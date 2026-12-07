---
recordType: 学习笔记
figure: geometry
example: true
media: [代码]
title: '机器人坐标变换：从公式到数值验证'
date: 2026-12-06T09:00:00+08:00
slug: coordinate-transforms
description: 用二维刚体变换说明坐标方向、旋转和平移，并通过往返误差验证实现。
summary: 用二维刚体变换说明坐标方向、旋转和平移，并通过往返误差验证实现。
categories: ["机械臂"]
tags: ["坐标变换","JavaScript"]
weight: 1
---

> 建站配套教学示例。文中数值由随附代码生成，不代表真实机器人测试。

## 问题与背景

机器人上的点可能以传感器、机器人本体或世界坐标表示。同一个物理点，在不同参考系下有不同坐标。先明确“从哪个参考系到哪个参考系”，再写矩阵，可以减少方向错误。

这里采用二维右手坐标系、列向量，长度单位为米、角度单位为弧度。定义 \(T_{WB}\) 把本体系 B 中的坐标映射到世界系 W。

## 原理与假设

刚体运动由旋转和平移组成：

$$
p_W=R(\theta)p_B+t,\qquad
R(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{bmatrix}.
$$

平移 \(t\) 表示本体系原点在世界系中的位置。齐次坐标把两步合并成一次矩阵乘法：

$$
\begin{bmatrix}x_W\\y_W\\1\end{bmatrix}
=\underbrace{\begin{bmatrix}\cos\theta&-\sin\theta&t_x\\\sin\theta&\cos\theta&t_y\\0&0&1\end{bmatrix}}_{T_{WB}}
\begin{bmatrix}x_B\\y_B\\1\end{bmatrix}.
$$

## 实现过程

令点为 \(p_B=(1,0)\)，机器人逆时针旋转 \(\pi/2\)，平移为 \(t=(2,3)\)。先旋转得到 \((0,1)\)，再平移得到 \(p_W=(2,4)\)。核心实现位于实验包的 `math.mjs` 中，函数为 `transform2D`。

```javascript
const world = transform2D([1, 0], Math.PI / 2, [2, 3]);
// [2, 4]
```

## 验证结果

逆变换是 \(p_B=R^T(p_W-t)\)。把世界点还原后，欧氏误差约为 **6.12 × 10⁻¹⁷ 米**，属于本例双精度浮点计算的舍入误差。

测试还覆盖负角度、零旋转和不同平移，往返误差要求小于 10⁻¹² 米。往返验证之外，单独检查已知输入得到 `(2, 4)`，避免正反函数以相同方式出错却仍然通过测试。

## 失败与局限

本例只涉及平面刚体运动，没有讨论三维旋转的参数化、时间同步与标定误差。误差接近零只能说明这组数学计算一致，不能证明实物坐标标定准确。

## 复现入口与参考资料

{{% labrun %}}

继续阅读：[逆变换为什么不能只取反平移]({{< ref "/posts/frame-inverse-bug" >}})。
