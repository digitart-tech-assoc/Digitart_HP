---
title: "【Unity Timeline × Blender】MMDで自作モデルにナルトダンスを踊らせてみた"
date: "2026-12-20"
author: "みみすけ"
excerpt: "カメラワークからナルトダンスのミーム動画を完全再現しました"
category: "column"
---

# 【Unity Timeline × Blender】MMDで自作モデルにナルトダンスを踊らせてみた
![01_hero.jpg](/images/articles/2026-12-20/1797763015151-0-01_hero.webp)
こんにちは、3年のみみすけです。<br>
このたび、大学の講義で映像作品を作る課題が出たので、UnityのTimeline機能を使って制作しました。この記事では、そのときにやったことを作業ログのような形でまとめていきます。

サンプルとして講義中ではユニティちゃんを踊らせていましたが、あまり面白くないと感じたため、少し前に流行った「[ナルトダンス](https://www.youtube.com/shorts/3gutcQn0mcs)」を、しょぼんの怪物8人に踊らせることにしました。

この記事では、モデル作りから録画までに何をやったかを書いていきます。MMDのモーションを自作モデルに適用させたい人やTimelineで映像を作りたい人の参考になればうれしいです。

## 完成したもの
50秒のMVです。[元ネタ](https://www.youtube.com/shorts/3gutcQn0mcs)の動画と同じく、遠くから駆け寄ってきて顔の前で印を結び、しばらく好き勝手に動いた後、曲のメロディーが始まるところで全員が踊り出します。
<iframe width="315" height="504" src="https://www.youtube.com/embed/_VRyQ2zrrik" title="しょぼんのナルトダンス" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
![02_mv_intro.jpg](/images/articles/2026-12-20/1797763048218-0-02_mv_intro.webp)

### Requirements
- Unity 6000.3.29f1
- Timeline 1.8.13
- Cinemachine 3.1.8
- Unity Recorder 5.1.8
- Blender 4.5, Blender Python
  - アドオン：mmd_tools 4.5.14
- Python librosa, NumPy

### 全体の流れ
1. Blenderでしょぼんのモデルを作る
2. VMDのモーションデータを適用させUnityへ持っていく
3. 導入部分のモーションを自作
4. 背景の用意
5. カメラワークの設定
6. 録画
7. おわりに

## 1. Blenderでしょぼんのモデルを作る
### 骨の名前をVMDにそろえておく

ダンスのモーションは、[BowlRoll](https://bowlroll.net/file/309380)で配布されているナルドダンスのMMDデータを用いました。PMX対応のモーションファイル（VMD）は、それぞれのボーンに固有の名前とトランスフォームデータを持っており、自作モデルを躍らせる際にはボーン構造を同じにしておく必要があります。
> 補足<br>
> MMD: 3Dキャラを動かして映像を作るためのソフトの名称<br>
> PMX: MMDで動かすモデルのファイル形式<br>
> VMD: アニメーションデータのファイル形式

モデルはBlenderで作成しました。といっても、先ほどのボーン構造をまず組み立て、Skinモディファイアで肉付けしています。しょぼんの顔をテクスチャとして貼るため、顔のみUV球を別に作りました。通常のキー操作で造形していくモデリングではなく、Pythonスクリプトで全て数値的に処理しています。
![03_model.jpg](/images/articles/2026-12-20/1797763076929-0-03_model.webp)

腕はTポーズではなく、Aポーズをとらせています。VMDでは、モデルの基本姿勢からどれだけ回したかで表すので、MMDの標準モデルに近いポージングにする必要があります。

![04_bones.png](/images/articles/2026-12-20/1797763107909-0-04_bones.webp)

MMDの仕様に則り、足は[IK](https://gamemakers.jp/glossary/ik%EF%BC%88%E3%82%A4%E3%83%B3%E3%83%90%E3%83%BC%E3%82%B9%E3%82%AD%E3%83%8D%E3%83%9E%E3%83%86%E3%82%A3%E3%82%AF%E3%82%B9%EF%BC%89/)で動かします。「左足IK」の位置に足首が来るように太ももとすねを曲げています。

### 顔は球にテクスチャを貼るだけ

顔は画像ソフトのテキスト挿入機能で「´・ω・｀」を書いた（描いた）画像を作り、頭のテクスチャとして貼っています。
![05_face_texture.png](/images/articles/2026-12-20/1797763139140-0-05_face_texture.webp)
完成形を見てもらえれば分かりますが、最初は頭が小さすぎてしょぼんのシュールさがあまり目立たなかったため、顔の半径を肩の下ぐらいにまで大きくしました。

## 2. VMDを適用させUnityへ持っていく
### mmd_toolsで読み込む
VMDの読み込みには、Blenderのアドオンの[MMD Tools](https://github.com/UuuNyaa/blender_mmd_tools)を使用しました。先ほどのPythonプログラムに以下を記述し、作った骨格をMMDモデルとして登録してからVMDを読み込みます。`convert_to_mmd_model`なんてドンピシャな処理すぎる～
```python
bpy.ops.mmd_tools.convert_to_mmd_model(scale=0.08)
bpy.ops.mmd_tools.import_vmd(filepath=vmd_path, scale=0.08)
```

`scale=0.08` はMMDの長さの単位をメートルに直すための値です。ここまでを実装すると、Blender上でナルトダンスを踊ってくれるようになります。

### IKのベイク

IK、全身のボーンをVMDに適用させ、正常にアニメーションすることが確認されたら、現状の状態をキーフレームにベイクします。
```python
bpy.ops.nla.bake(frame_start=0, frame_end=1305, visual_keying=True,
                 clear_constraints=True, use_current_action=False, bake_types={'POSE'})
```
`visual_keying=True` にすると、IKによって曲がったボーン情報がそのままキーフレームに記録されます。これによって、FBXエクスポート→Unityインポートが可能になります。

> Blender4.4以降では、アクション（アニメーション）に`action.slots`という、どのオブジェクト用のデータかを示すデータが生成されます。<br>
> 複数のアクションをまとめてFBXに書き出すとき、この名前が一致していないとそのアクションだけ静止状態として書き出されることがあります。書き出す前に `slot.name_display` で全ての名前をそろえれば直ります。
> ```python
> for action in bpy.data.actions:
>    for slot in action.slots:
>        slot.name_display = 'ShobonArmature'
> ```

## 3. 導入部分のモーションを自作
[元動画](https://www.youtube.com/shorts/3gutcQn0mcs)は、曲の前奏の間に少年たちが遠くから走ってきて、顔の前で印を結び、しばらくわちゃわちゃしてから踊り出します。使用したモーションデータにはこの部分がないので、BlenderのPythonスクリプトでそれっぽい動きを付けました。

### 最初の走り込み
コマ送りの連番画像
- 2歩（1周期）を0.5秒に設定
- 両足を宙に浮かせる時間帯を多くとり、自然に走っている感じをだす
- 着地はかかとから/つま先で蹴る
- ナルト走り(?)を再現するため腕は後ろに
![06_run.jpg](/images/articles/2026-12-20/1797763180231-0-06_run.webp)

### 定位置について後の挙動
元動画では、それぞれが定位置に着いた後、立ったままふらふら、両手を上げて盛り上がる、ジャケットを脱ぐ、カメラを指さす、などの動きをしています。

そこで、これらの動作をばらつきを持たせて行わせるようにしました。さすがにジャケットを脱ぐ動作は工数がかかりすぎるので断念。
![07_idle.jpg](/images/articles/2026-12-20/1797763209631-0-07_idle.webp)
仕草を並べるだけだとロボットっぽくなるので、さらに重心の左右移動、拍に合わせた軽いジャンピング、よそ見などを入れています。これらは周期の違うsin波を3つ重ねた値で動かし、人ごとに周波数は$0.17〜0.29$Hz、$0.43〜0.61$Hz、$0.95〜1.25$Hz、からランダムに選び、位相もランダムとなっています。

3つの波を合わせた後、$[-1,1]$で正規化を行っています。
```python
class Noise:
    def __init__(self, rng):
        self.terms = [(rng.uniform(0.17, 0.29), rng.uniform(0, 6.3), 1.0),
                      (rng.uniform(0.43, 0.61), rng.uniform(0, 6.3), 0.6),
                      (rng.uniform(0.95, 1.25), rng.uniform(0, 6.3), 0.3)]

    def __call__(self, t):
        return sum(a * math.sin(2 * math.pi * f * t + p) for f, p, a in self.terms) / 1.9
```
8人分のこれらの動きは、事前に4種類の動きの組み合わせを定義しておき、これらから均等に種類を割り当て、左右反転・遅延などでさらにばらつきを持たせています。
```python
BASE = {
    0: dict(R=[(2.55, 'point'), (3.6, 'pump'), (4.9, 'hang'), (5.6, 'shake'), (6.4, 'one_up'), (7.3, 'up_v'), (8.4, 'loose'), (READY, 'hang')],
            L=[(2.55, 'hang'), (3.6, 'hips'), (4.9, 'hang'), (5.6, 'shake'), (6.6, 'loose'), (7.3, 'up_v'), (8.4, 'loose'), (READY, 'hang')],
            steps=[(4.6, 'R', 0.03, 0.10), (5.2, 'L', 0.04, 0.12), (8.95, 'R', 0, 0), (9.2, 'L', 0, 0)],
            run='wing', lift_arm=None),
    1: dict(...), 
    2: dict(...),
    3: dict(...)
}
VARIANTS = [(0, False, 0.0), (1, False, 0.0), (2, False, 0.0), (3, False, 0.0),
            (1, True, 0.25), (2, True, 0.15), (3, True, 0.30), (0, True, 0.20)]
```

## 4. 背景の用意
今回は課題の一環として制作したため、配布された相模原キャンパスのチャペル前広場の点群データを背景素材として用いました。

元動画のようにするのであれば、こうした開けた場所のSkyboxを用意することをお勧めします。

### おすすめサイト：Poly Haven
https://polyhaven.com/

Skybox（HDRIファイル）が無料・高画質で大量にあるほか、リアルなテクスチャなども入手できます。リアル志向の作品を制作するときにはガチ重宝しそう。

## 5. カメラワークの設定
### Timelineの全体
Timelineには、8人分のアニメーション、カメラ、曲、画面のフェード、録画のトラックを並べています。
![image.png](/images/articles/2026-12-20/1797779625740-0-image.webp)

カメラはCinemachineの仮想カメラを計11台置き、Cinemachineトラックにそれぞれを並べました。すべてに保管を適用させることで1台のカメラが移動しているように見せています。各カメラにはChinemachineの基本機能である手ブレノイズの他、以下で示す傾きモーションを実装しています。
![image.png](/images/articles/2026-12-20/1797779759381-0-image.webp)
![09_mv_dance.jpg](/images/articles/2026-12-20/1797763278588-0-09_mv_dance.webp)

### 拍に合わせてカメラを傾ける
[元動画](https://www.youtube.com/shorts/3gutcQn0mcs)は、メインメロディーが始まるとカメラがリズムに合わせて左右に傾きます。これを実現するため、Cinemachineの拡張（`CinemachineExtension`）を継承して、カメラのダッチ角（視線を軸にした傾き）に値を足しています。Chinemachineはプログラムからこうしたカスタマイズができるようにこのようなクラスを用意してくれています。便利～

```csharp
double t = director.time; 
float beats = (float)((t - firstBeat) * bpm / 60.0);       // 何拍目か
float c = Mathf.Cos(Mathf.PI * beats);                     // 拍の頭で+1と-1を行き来する
c = Mathf.Sign(c) * Mathf.Pow(Mathf.Abs(c), 0.6f);         // cos波に補正をかける
float w = Mathf.Clamp01((float)(t - startTime) / fadeIn);
state.Lens.Dutch += angle * w * c;
```

`cos(π×拍数)` は拍の頭ごとに+1と-1を行き来するので、2拍で左右に1往復します。単純なcos波であると滑らかすぎて元動画のようなキレがなかったので、変位の絶対値を0.6乗させ、0付近をすばやく通り過ぎるようにしました。
![11_dutch.png](/images/articles/2026-12-20/1797763311447-0-11_dutch.webp)
※時刻取得にはTimelineの再生時刻を使っています。Time.timeを用いてしまうとTimeline上のと同期ずれが生じます。

### 暗転
フェードイン/アウトは、画面にCanvasをつけてImageの透明度を調節することで実現させました。

## 6. 録画
一通り挙動が来出たので、Unity Recorderで録画します。元動画のように、縦画面比(1080×1920)で作成しました。

ただ、RecorderでMP4を書き出すと、シーンの読み込みなどで毎回それなりの音と映像のずれが生じてしまったため、Play後5秒間はTimeline自体を再生しないという処理を挟みました。PCのスペック等によっては起こりうると思うのでご参考までに。

## 7. おわりに
今回やったことの一番のミソは、自作モデルにVMDデータを適用させることだと思います。MMD自体かなり古いソフトなので、情報もあまりありませんでした...

MMDのモーションをUnityで行わせる使う方法はよくありますが、自分でBlenderで一からモデルを作る場合、今回のようにボーン構成をMMDにそろえて焼き込んでしまうのが一番手っ取り早いと思います。

久々に　Blenderでモデルいじいじ→Unityで動かす　を行えたので満足。

今回の内容に少しでも興味をもったなら、是非[入会ページ](https://www.digitart.jp/join)をのぞいてみてください！

## 書いた人
みみすけ<br>
[GitHub](https://github.com/mimisukeMaster), [Portfolio](https://mimisukemaster.vercel.app/)

## 使用したデータ・ツール
- モーションデータ：[科目三](https://bowlroll.net/file/309380)（created by 妮谷丹, BowlRoll）
- 音源：[元動画](https://www.youtube.com/shorts/3gutcQn0mcs)の前奏（YouTube）
- Blenderアドオン：[MMD Tools](https://github.com/UuuNyaa/blender_mmd_tools)（UuuNyaa、GPL-3.0）

## 参考
- 記事：[BlenderでPMX/VMDを読み込む際、ボーンの名前を置き換える](https://scrapbox.io/keroxp/Blender%E3%81%A7PMX%2FVMD%E3%82%92%E8%AA%AD%E3%81%BF%E8%BE%BC%E3%82%80%E9%9A%9B%E3%80%81%E3%83%9C%E3%83%BC%E3%83%B3%E3%81%AE%E5%90%8D%E5%89%8D%E3%82%92%E7%BD%AE%E3%81%8D%E6%8F%9B%E3%81%88%E3%82%8B)（keroxp, Scrapbox）
- HDRI素材：[Poly Haven](https://polyhaven.com/)
