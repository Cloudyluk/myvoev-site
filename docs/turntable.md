# MYVO Turntable 360 组件（可复用）

一套模型，任何车复用：换车只换 frames 数组，拖动/阻尼/惯性/无极调速不用改。

- 源码 `src/lib/turntable.ts`，类 `Turntable(stage, img, overlayImg)`
- `setFrames([front, front34, side, rear34, rear, rear34L, sideL, front34L])` 8 帧起，12/24 帧更顺
- `setStill(src)` 无角度图时单图倾斜模式
- 无极调速：gain 随拖动速度连续变化，慢拖精细、快甩跟手
- 阻尼：速度平滑 + 松手惯性衰减 0.945/帧，苹果式手感
- 帧间交叉淡化 + 透视倾斜，消除跳帧
- 新车接入：按角度生成/拍摄同背景同高度图，WebP，传入数组即可
