# 心有灵息 · SYNORA

**[打开项目展示网站](https://raye629.github.io/synora/)**

清醒时先问，夜里用光回应。SYNORA 将语音交互、枕头压力和毫米波雷达信号结合起来，帮助用户在睡前选择放松练习，在夜间起身时获得照明，早晨回顾昨晚的记录。

## 体验原型

- [观看 85 秒实机演示](https://raye629.github.io/synora/#film-section)，从按压压力片开始，看到小溪发出邀请、响应语音关灯，再到起夜灯亮起。
- [浏览五个移动端界面](https://raye629.github.io/synora/#app)，查看情绪调节、工作专注、睡眠报告与练习回顾。
- [试试起夜灯模拟](https://raye629.github.io/synora/#logic)，分别改变枕头压力和雷达信号，观察翻身与离开时的区别。网页模拟不会操作真实设备。

## 项目资料

[项目说明 PDF](https://raye629.github.io/synora/synora-project.pdf) · [1080p 实机演示](https://raye629.github.io/synora/synora-demo.mp4) · [核心代码与测试 ZIP](https://raye629.github.io/synora/synora-source.zip)

仓库根目录为静态网站。下载并解压核心代码包后，可按包内中文 README 运行 193 项离线测试。代码包含床边控制、移动端交互、脑电分析与报告逻辑，已排除个人记录、签名、密钥与设备配对信息。

## 本地预览

在仓库目录运行 `python3 -m http.server 8080 --bind 127.0.0.1`，用浏览器打开 [本地首页](http://127.0.0.1:8080/)。

## 展示范围

灯带和语音为实机演示。移动端专注曲线使用合成脑电回放，整夜睡眠分期、练习前后对比和晨间播报使用模拟数据，仅用于说明原型交互流程。
