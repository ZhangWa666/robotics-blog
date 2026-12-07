# 机器人基础算法示例工程

建站配套教学示例，不代表站主个人项目经历。输入均为合成数据或已知几何量。

环境：Node.js 22 或更新版本，无第三方依赖。已在 Windows、Node.js 24.15.0 上验证。

保持压缩包中的目录结构，在包含 `experiments` 和 `tests` 的根目录打开终端。

## 运行（Windows / Linux / macOS）

```text
node experiments/robotics-lab/run.mjs
```

命令来源：`node` 是 Node.js 的命令行程序，不是首字母缩写。唯一参数是模块的相对路径；`.mjs` 表示 JavaScript 模块。没有其他选项。

预期：终端打印实验结果，并生成 `static/downloads/results.json` 和 `static/downloads/kalman.svg`。坐标往返误差约 6.12e-17 米；两组机械臂解误差为 0；重投影误差为 0；滤波 RMSE 约 0.155237 米。RMSE 全称为 Root Mean Square Error（均方根误差）。

## 自动验证

```text
node --test tests/robotics.test.mjs
```

`node` 含义同上；`--test` 启动 Node.js 内置测试运行器；`tests/robotics.test.mjs` 是测试文件路径。预期：4 组测试全部通过，包括坐标约定、可达性、相机单位、滤波解析值和错误输入。

## 输入和指标

- 几何实验使用米与弧度，右手坐标系、列向量。
- 滤波共 100 个采样，前 50 个真值为 2 米，之后为 3 米。
- 观测为 `truth + 0.45*sin(2.4*i) + 0.15*cos(0.7*i)`，无随机采样。
- 初始均值 0、初始方差 1，Q=0.01，R=0.25。
- 脚本没有计算性能计时，不得据此评价实时性能。

局限：无硬件、无碰撞检测、无传感器融合；周期扰动不满足独立白噪声假设。低数值误差只验证本例的计算一致性。

独立建仓时，可直接复制本包为新仓库；网站文章链接需要随后更新。代码按附带 MIT License 授权。
