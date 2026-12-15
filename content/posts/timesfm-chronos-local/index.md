---
title: 把两个时序基础模型跑在本机：TimesFM 3.0 与 Chronos-2
date: 2026-12-12
tags: [时序, 模型实测, Python]
collection: local-models
order: 1
summary: 两个零样本时序基础模型在本机跑通的全过程：规格与许可红线、环境与权重、最小可跑代码，以及 CPU/GPU 实测数字和几个不会报错的坑。
alt: 浅灰白底左上“本地模型实测”眉标与赭色短线，右上浅灰衬线数字 01，左侧深色大标题“把两个时序基础模型跑在本机”与副题，右下 AirPassengers 真实序列折线，最后 12 步为 TimesFM 3.0 与 Chronos-2 的预测中位数与 80% 区间带
---

时序基础模型（time-series foundation model）是这么一类东西：在大量别人的时间序列上预训练好，拿过来直接预测你的序列，不用在你的数据上训练。所谓零样本（zero-shot），就是"不训练就用"。这类模型云端 API 很多，但跑在本机有两个实在的好处：数据不出机器，以及没有按次计费的账单。这一篇把两个代表模型在本机跑通：Google 的 TimesFM 3.0 与 Amazon 的 Chronos-2。代码全部真跑过，表里的数字是跑出来的，不是抄模型卡的。

跑通只是第一步。"能预测"和"预测得比朴素方法好"是两件事，后者留给下一篇《[零样本预测可靠吗](/blog/zero-shot-eval-honesty)》。

## 规格与许可红线

先摆规格，再写代码。两个模型的形状不一样，接口也不一样，混着用会踩坑：

| 项 | TimesFM 3.0 | Chronos-2 |
|:--|:--|:--|
| 参数量 | 0.3B（F32 权重约 1.23 GB） | 0.12B（119.5M，F32 权重约 0.48 GB） |
| 架构 | 20 层 Transformer，patch 32 进 / 64 出 | T5 风格编码器-解码器（12 层，d=768），patch 16 进 / 16 出 |
| 上下文上限 | 15,360 点，超长自动截取最近一段 | 8,192 点；单步预测上限 1,024 步（64 个输出 patch） |
| 输出 | 点预测 + 9 个分位（0.1–0.9） | 点预测 + 分位（分位水平可自选） |
| 多变量 | 单次最多 32 个 variate，支持协变量 | 支持多序列批量，协变量走另一组入口 |
| 代码许可 | Apache-2.0（PyPI 包 `timesfm`） | Apache-2.0（PyPI 包 `chronos-forecasting`） |
| **权重许可** | **TimesFM Non-Commercial License v1.0：禁商用与生产环境** | **Apache-2.0** |

最后一行是红线，单独说清楚：**代码的许可和权重的许可是两份东西**。TimesFM 的代码随便用，但 3.0 的权重不允许商用与生产环境；要商用只能退回 2.5 及更早版本（那些权重是 Apache-2.0），或者换 Chronos-2。个人博客里跑实测、写文章属于非商用，没问题；但如果你打算把模型接进公司产品，先过法务这一关，别等上线才发现权重不让用。

## 环境与权重

本机是 Windows + RTX 5060（Blackwell，sm_120）。这个卡有个坑：torch 2.15 只在 `cu132`/`cu134` 通道提供 Blackwell 支持，`cu128` 通道最高只有 2.11，装错了 `cuda.is_available()` 直接 False。用 uv 建环境，先装 CUDA 轮子再装其余依赖：

```bash
uv venv --python 3.14 .venv

# 1) CUDA 版 torch；UV_DEFAULT_INDEX 必须清空，否则仍从镜像解析到 CPU 轮子
export UV_DEFAULT_INDEX=
uv pip install --python .venv/Scripts/python.exe "torch==2.15.0+cu134" \
  --index-url https://download.pytorch.org/whl/cu134

# 2) 其余依赖走清华镜像，本机直连 PyPI 太慢
export UV_DEFAULT_INDEX=https://pypi.tuna.tsinghua.edu.cn/simple
uv pip install --python .venv/Scripts/python.exe "timesfm[torch]==3.0.2" chronos-forecasting
```

没有 NVIDIA GPU 的机器跳过第 1 步，第 2 步会装 CPU 版 torch——这两个模型都小到 CPU 能跑，GPU 不是门槛。

权重从 Hugging Face 下。本机直连 `huggingface.co` 超时，走镜像：

```bash
export HF_ENDPOINT=https://hf-mirror.com
export HF_HUB_DISABLE_XET=1

.venv/Scripts/python.exe -c "
from huggingface_hub import snapshot_download
for repo in ['google/timesfm-3.0-pytorch', 'amazon/chronos-2']:
    print(snapshot_download(repo))
"
```

下完落在 `~/.cache/huggingface/hub/` 里，之后加载直接读缓存。缓存齐了以后建议加 `HF_HUB_OFFLINE=1` 再跑：`from_pretrained` 默认会先联网核对版本，直连超时的机器上这一步能卡几分钟，而离线模式直接读缓存，秒过。

## 最小可跑代码

TimesFM 3.0 的入口模块叫 `timesfm3`（不是旧版的 `timesfm.TimesFm`，抄旧教程会 ImportError）：

```python
import numpy as np
from timesfm3 import ModelConfig, TimesFM3Evaluator

forecaster = TimesFM3Evaluator(ModelConfig(
    checkpoint_path="google/timesfm-3.0-pytorch",
    device="cpu",          # 有 GPU 时改成 "cuda"
    per_core_batch_size=32,
))

ts1 = np.linspace(0, 1, 100).astype(np.float32)
ts2 = np.sin(np.linspace(0, 24, 72)).astype(np.float32)
outputs = list(forecaster.predict_batch(
    [ts1, ts2], horizon=12, return_quantiles=True))

print(outputs[0].forecast.shape)    # (12,)    点预测
print(outputs[0].quantiles.shape)   # (12, 9)  9 个分位，中位数是第 5 列
```

Chronos-2 走 pipeline，接口形状不同，**返回顺序是个坑**：

```python
import numpy as np
from chronos import Chronos2Pipeline

pipe = Chronos2Pipeline.from_pretrained("amazon/chronos-2", device_map="cpu")

quantiles, points = pipe.predict_quantiles(
    [ts1, ts2], prediction_length=12)
# 第一组是分位：每条序列 (1, 12, 9)
# 第二组才是点预测：每条序列 (1, 12)
print(quantiles[0].shape, points[0].shape)
median = quantiles[0][0, :, 4]      # (12,) 中位数
```

`predict_quantiles` 返回的是 `(分位, 点预测)`，不是直觉上的 `(点预测, 分位)`。接反了不会报错：点预测那组只有两维，你按三维去取分位会 IndexError，但按两维去取"中位数列"会静默取到第 5 个时间点的点预测值，拿一个数当整条预测去算误差，数字看着还挺像回事。下一篇里我们会真的踩到这个坑，以及它是怎么被发现的。

## 实测：CPU 与 GPU

同一份代码，`device` 换 `cpu` / `cuda` 各跑一遍。正弦用例是 512 点上下文预测 64 步，真值按**同一采样步长**续出来（这一步写错会造出假的坏成绩，下一篇细说）；线性用例是 `3t + 7` 外推 32 步，理论末值 484。

| 检查 | TimesFM CPU | TimesFM CUDA | Chronos CPU | Chronos CUDA |
|:--|--:|--:|--:|--:|
| 加载权重 | 1.44 s | 1.81 s | 0.30 s | 0.30 s |
| 2 条序列 × 12 步 | 0.17 s | 0.46 s | 0.05 s | 0.15 s |
| 512 点上下文 × 64 步 | 0.16 s | 0.11 s | 0.05 s | 0.03 s |
| 正弦 MAE（中位数） | 0.0024 | 0.0024 | 0.0087 | 0.0087 |
| 线性外推末值（理论 484） | 484.00 | 484.00 | 481.67 | 481.67 |
| 显存峰值 | — | 1.36 GB | — | 0.51 GB |

几个读法：

- **小批量下 GPU 不比 CPU 快**。2 条序列 × 12 步这种小活，CUDA 反而慢两三倍——kernel 启动和主机到设备的拷贝比计算本身贵。到 512 × 64 这个量级 GPU 才开始略快。对这个尺寸的模型，"上 GPU 就快"不成立，批量大小才是开关。
- **加载时间冷热差一个数量级**。表里是权重已在操作系统缓存里的温启动；当天第一次冷加载实测 36.4 s（磁盘与杀毒软件过一遍 1.23 GB）。报加载时间不说冷热，数字就没有意义。
- **线性外推 TimesFM 是精确的**（484.00），Chronos-2 差 2.33。这个偏差的成因没有追（patch 回归不保证线性外推精确，但只是猜测，不当结论写）；能确认的是它远小于朴素基线在同一条序列上的误差，不影响"能用"的判断。正弦上两者都远好于"复制末值"基线（MAE 1.1602）。
- 精度与设备无关：同一模型 CPU 与 CUDA 的 MAE 完全一致，浮点路径没有引入可见差异。

## 不会报错的坑

按踩到的顺序列：

1. **stdout 是 GBK**。Windows 控制台默认码页打印中文直接 UnicodeEncodeError。跑脚本前 `export PYTHONIOENCODING=utf-8`，或者代码里只 print ASCII。
2. **环境变量只活在当前 shell**。`HF_ENDPOINT`、`PYTHONIOENCODING` 新开终端就没了，症状是"昨天还能跑今天卡死"——卡死的那步其实是直连 Hugging Face 超时。
3. **symlink 警告**。Windows 不开开发者模式时 huggingface_hub 会警告缓存退化为复制存储，功能正常，只是多占磁盘；可以设 `HF_HUB_DISABLE_SYMLINKS_WARNING=1` 关掉。
4. **返回顺序与模块名**。`timesfm3` 不是 `timesfm.TimesFm`；`predict_quantiles` 先分位后点预测。这两处都不报错地错。
5. **许可**。再重复一遍：TimesFM 3.0 权重非商用。写进你的部署文档，别只写在这篇博客里。

## 下一篇

跑通之后真正的问题是：这些零样本预测比"复制上一个值""复制去年同月"好多少？给出的区间能不能当置信度用？下一篇用四条序列、三个滚动起点和三条朴素基线做对照，包括两个我们自己踩进去的测量坑，和一条被复验推翻的"阴性结果"。