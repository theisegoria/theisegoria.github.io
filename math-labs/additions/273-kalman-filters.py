# Addition by hand: Kalman filters (exec'd by build.py). Labs 1 and 2 are 3D, lab 3 is flat.
add_expansion('kalman-filters','Kalman filters: tracking what you cannot see directly','カルマンフィルター：直接見えないものを追いかける',r"""A drone does not know where it is. It has a rough idea from a moment ago, a rule for how it moves, and a satellite fix that is wrong by a few meters. None of the three is good enough alone. The Kalman filter combines them, step after step, and always knows how unsure it still is.

The idea needs only two facts. The first is that two uncertain answers to the same question combine into one that is more certain than either, with the more precise answer counting for more. The second is that uncertainty grows while nobody is looking, because things move in ways the rule does not foresee.

So the filter breathes. It predicts, and its cloud of possible positions swells. It measures, and the cloud shrinks. How far it moves toward a new measurement is set by a single number or matrix, the gain, and for a system that stays the same the gain settles to a constant.

Rudolf Kálmán published the method in 1960, and it soon guided spacecraft to the Moon. The experiments here fuse a camera with a radar, follow a drone through missing fixes, and let you choose the gain yourself and pay for a bad choice.""",r"""ドローンは自分の位置を知りません。わかっているのは、少し前の大まかな位置、動き方の規則、そして数メートルずれているかもしれない衛星測位だけです。どれも 1 つでは足りません。カルマンフィルターは、この 3 つを一歩ごとに組み合わせ、自分がまだどれだけ不確かかもいつも把握しています。

必要な考え方は 2 つだけです。1 つ目は、同じ問いに対する不確かな答えが 2 つあれば、合わせた答えはどちらよりも確かになり、精密な方の答えほど重く数えられるということです。2 つ目は、見ていない間に不確かさが増えるということです。物は規則が予想しない動きをするからです。

フィルターは呼吸をするように働きます。予測すると、可能な位置の雲がふくらみます。測定すると、雲が縮みます。新しい測定の方へどれだけ動くかは、利得という 1 つの数または行列で決まります。性質の変わらない系では、利得は一定の値に落ち着きます。

ルドルフ・カルマンがこの方法を発表したのは 1960 年で、まもなく宇宙船を月へ導くのに使われました。ここでの実験では、カメラとレーダーの答えを合わせ、測位の途切れるドローンを追い、最後に自分で利得を選んで、選び方が悪いとどうなるかを確かめます。""",'applications','Probability and inference: normal distributions and variance; linear algebra: matrices and eigenvectors; control theory helps','確率と推論（正規分布と分散）、線形代数（行列と固有ベクトル）。制御理論を知っているとさらによくわかります','G. Welch and G. Bishop · An Introduction to the Kalman Filter','https://www.cs.unc.edu/~welch/kalman/kalmanIntro.html',[
L('kf-fuse','1. Two blurry answers make a sharper one','1. ぼやけた 2 つの答えから、鋭い 1 つの答えへ',
 r"""Ask two instruments where a drone is and you get two different answers. Each comes with its own doubt, and the doubt has a shape. A camera sees the direction very well but can hardly judge distance. A radar is the opposite.

Try: Swing the radar round to \(0^\circ\) and then to \(90^\circ\), and watch the gold cloud shrink and stretch.

The rule for combining them is short. Certainty is the inverse of variance, and certainties add. For one number with standard deviations \(\sigma_1\) and \(\sigma_2\) this gives a combined variance that is smaller than both, and an average in which each reading is weighted by its own certainty. A sensor twice as sharp counts four times as much.

In space the variance becomes a matrix \(P\), whose eigenvectors are the axes of the cloud. The same sentence still holds with matrix inverses. Where one cloud is long and the other thin, the thin one decides. That is why two poor instruments with different weaknesses can beat one good one.

What the two cannot repair is a weakness they share. With the radar at \(90^\circ\), its poor direction covers the poor direction of the camera, and the gold cloud stays long there.""",
 r"""2 つの機器にドローンの位置を尋ねると、違う答えが返ってきます。それぞれの答えには不確かさがあり、その不確かさには形があります。カメラは方向をよく捉えますが、距離はほとんど判断できません。レーダーはその逆です。

試す：レーダーを \(0^\circ\) へ、次に \(90^\circ\) へ回し、金色の雲が縮んだり伸びたりするようすを見てください。

合わせ方の規則は短いものです。確かさは分散の逆数で、確かさは足し算できます。標準偏差が \(\sigma_1\) と \(\sigma_2\) の 1 つの数なら、合わせた分散はどちらよりも小さくなり、答えは、それぞれの読みに自分の確かさの重みをつけた平均になります。2 倍鋭いセンサーは 4 倍重く数えられます。

空間では分散が行列 \(P\) になり、その固有ベクトルが雲の軸になります。逆数を逆行列に置き換えれば、同じ規則がそのまま成り立ちます。一方の雲が長く、もう一方が薄い向きでは、薄い方が答えを決めます。弱点の違う 2 つの粗い機器が、1 つの良い機器に勝てるのはこのためです。

2 つでも直せないのは、共通の弱点です。レーダーを \(90^\circ\) に置くと、レーダーの苦手な向きがカメラの苦手な向きに重なり、金色の雲はそこで長いまま残ります。""",
 [('Certainties add','確かさは足し算',r"\frac1{\sigma^2}=\frac1{\sigma_1^2}+\frac1{\sigma_2^2}"),
  ('Combined answer','合わせた答え',r"x=\sigma^2\left(\frac{x_1}{\sigma_1^2}+\frac{x_2}{\sigma_2^2}\right)"),
  ('Clouds in space','空間の雲',r"P^{-1}=P_1^{-1}+P_2^{-1}"),
  ('Their center','その中心',r"x=P\left(P_1^{-1}x_1+P_2^{-1}x_2\right)")],
 r"A camera gives \(x_1=11\) m with \(\sigma_1=2\) m, a radar \(x_2=9\) m with \(\sigma_2=1\) m. The certainties are \(0.25\) and \(1\), together \(1.25\), so \(\sigma=\sqrt{1/1.25}=0.8944\) m. The weights are \(0.25/1.25=0.2\) and \(1/1.25=0.8\), and the answer is \(0.2\cdot11+0.8\cdot9=9.4\) m.",
 r"カメラの読みが \(x_1=11\) m で \(\sigma_1=2\) m、レーダーの読みが \(x_2=9\) m で \(\sigma_2=1\) m とします。確かさは \(0.25\) と \(1\)、合計は \(1.25\) なので、\(\sigma=\sqrt{1/1.25}=0.8944\) m です。重みは \(0.25/1.25=0.2\) と \(1/1.25=0.8\) で、答えは \(0.2\cdot11+0.8\cdot9=9.4\) m になります。",
 r"The rule assumes that the two errors have nothing to do with each other. Two cameras on the same shaking mast err together, and fusing them as if they were independent gives a cloud that is too small. It also assumes that neither instrument is biased. Here each one is taken to be four times sharper in its good direction than in its bad one, a round number for the picture.",
 r"この規則は、2 つの誤差が互いに無関係であることを前提にしています。揺れる同じ柱に取りつけた 2 台のカメラは一緒にずれるので、独立だと考えて合わせると、雲が小さくなりすぎます。どちらの機器にも偏りがないことも前提です。ここでは、どちらの機器も得意な向きが苦手な向きの 4 倍鋭いとしています。図のために選んだ切りのよい数です。",
 'Two readings are equally sharp. How much sharper is their average?','同じ鋭さの読みが 2 つあります。平均はどれだけ鋭くなりますか？',
 r"The variance halves, so the standard deviation shrinks by \(\sqrt2\), to about \(71\%\).",r"分散が半分になるので、標準偏差は \(1/\sqrt2\)、およそ \(71\%\) になります。",
 [p('s1',r'Camera deviation \(\sigma_1\) (m)',r'カメラの標準偏差 \(\sigma_1\)（m）',.2,3,.1,2),p('s2',r'Radar deviation \(\sigma_2\) (m)',r'レーダーの標準偏差 \(\sigma_2\)（m）',.2,3,.1,1),p('phi',r'Angle between the lines of sight \(\varphi\) (°)',r'2 つの視線のなす角 \(\varphi\)（°）',0,90,5,60)]),
L('kf-track','2. Predict, look, correct','2. 予測し、見て、直す',
 r"""A drone flies round a field, and once a second a fix arrives that is wrong by several meters. The filter keeps two things: its best guess of position and speed, and a matrix that says how much to doubt them. It carries both forward in time.

Try: Press Fly and watch the cloud during the missing fixes. Then set them to 0 and see it breathe once a second.

Predicting is easy. The new position is the old one plus speed times time. But an error in the speed turns into a growing error in the position, and the drone may also have turned. So the variance grows, by the known rule \(FPF^{T}\) for the first cause and by an extra amount \(Q\) for the second.

Then the fix arrives. The filter compares it with its forecast and moves part of the way toward it. That part is the gain \(K\): close to \(1\) when the forecast is worse than the sensor, close to \(0\) when it is better. The speed is corrected as well, although nobody measured it, because the matrix remembers that a position ahead of the forecast goes with a speed that is too low.

When the fixes stop, only the prediction is left. The filter flies straight on, the cloud swells, and the first fix after the gap is believed almost completely. A filter that did not track its own doubt could not do that.""",
 r"""ドローンが野原を回り、1 秒に 1 回、数メートルずれた測位が届きます。フィルターが持つのは 2 つです。位置と速度の最良の見積もりと、それをどれだけ疑うべきかを表す行列です。フィルターはこの 2 つを時間とともに先へ進めます。

試す：「飛ばす」を押し、測位が途切れている間の雲を見てください。次に途切れを 0 にして、雲が 1 秒ごとにふくらんだり縮んだりするようすを見てください。

予測は簡単です。新しい位置は、前の位置に速度と時間の積を足したものです。しかし速度の誤差は、時間とともに大きくなる位置の誤差に変わります。ドローンが曲がったかもしれません。そのため分散は大きくなります。1 つ目の原因による分は規則 \(FPF^{T}\) で、2 つ目の原因による分は追加の量 \(Q\) で表します。

そこへ測位が届きます。フィルターはそれを予測と比べ、測位の方へ途中まで動きます。その割合が利得 \(K\) です。予測がセンサーより悪ければ \(1\) に近く、良ければ \(0\) に近くなります。速度は誰も測っていませんが、これも直されます。予測より先に進んでいたなら速度の見積もりが小さすぎた、という関係を行列が覚えているからです。

測位が止まると、残るのは予測だけです。フィルターはまっすぐ進むと考え、雲はふくらみ、途切れの後の最初の測位はほとんどそのまま信じられます。自分の不確かさを把握していなければ、こうはできません。""",
 [('Predict','予測',r"x^-=Fx"),
  ('Doubt grows','不確かさが増える',r"P^-=FPF^{T}+Q"),
  ('Gain','利得',r"K=P^-H^{T}\left(HP^-H^{T}+R\right)^{-1}"),
  ('Correct','修正',r"x=x^-+K\left(z-Hx^-\right)"),
  ('Doubt shrinks','不確かさが減る',r"P=(I-KH)\,P^-"),
  ('Steady motion, one axis','等速運動（1 つの軸）',r"F=\begin{pmatrix}1&T\\0&1\end{pmatrix},\quad H=\begin{pmatrix}1&0\end{pmatrix}")],
 r"Position is known to \(1\) m and speed to \(0.5\) m/s, independently. After \(T=4\) s without a fix, and with no acceleration, the variance of the position is \(1^2+0.5^2\cdot4^2=5\ \mathrm{m^2}\), a deviation of \(2.2361\) m. A fix with \(R=4\ \mathrm{m^2}\) now arrives. The gain is \(5/(5+4)=0.5556\), and the variance drops to \((1-0.5556)\cdot5=2.222\ \mathrm{m^2}\), a deviation of \(1.49\) m.",
 r"位置が \(1\) m、速度が \(0.5\) m/s の標準偏差で、互いに独立にわかっているとします。加速がなく、測位のないまま \(T=4\) 秒たつと、位置の分散は \(1^2+0.5^2\cdot4^2=5\ \mathrm{m^2}\)、標準偏差は \(2.2361\) m です。ここで \(R=4\ \mathrm{m^2}\) の測位が届きます。利得は \(5/(5+4)=0.5556\) で、分散は \((1-0.5556)\cdot5=2.222\ \mathrm{m^2}\)、標準偏差は \(1.49\) m に下がります。",
 r"The filter is only as honest as the \(Q\) and \(R\) it is given. With \(Q\) too small it is sure of itself and wrong, as the error graph shows. It also assumes linear rules and bell-shaped errors. For a turning car or a camera angle the rules are bent, and engineers then use the extended or the unscented form of the filter. The drone, its path and its noise are simulated here, with vertical fixes 1.6 times worse than horizontal ones.",
 r"フィルターの正直さは、与えられた \(Q\) と \(R\) で決まります。\(Q\) が小さすぎると、自信をもって間違えます。ずれのグラフで確かめられます。また、規則が線形で、誤差が釣り鐘形であることも前提です。曲がる車やカメラの角度では規則が線形ではないので、拡張カルマンフィルターや無香カルマンフィルターを使います。ここでのドローン、経路、誤差はどれも模擬したもので、垂直方向の測位は水平方向の 1.6 倍ずれるとしています。",
 'Why does the filter correct the speed when only the position is measured?','測っているのは位置だけなのに、フィルターが速度も直すのはなぜですか？',
 r"After a prediction, errors in position and speed are linked: a speed that is too low leaves the forecast behind. The matrix \(P^-\) holds that link, and the gain uses it.",
 r"予測の後では、位置の誤差と速度の誤差が結びついています。速度が小さすぎれば、予測は遅れます。行列 \(P^-\) がこの結びつきを持っていて、利得がそれを使うからです。",
 [p('q',r'Expected maneuvers, \(\log_{10}q\)',r'予想する動きの激しさ \(\log_{10}q\)',-2,1.5,.1,0),p('r',r'Noise of the fixes, \(\log_{10}r\) (m)',r'測位の誤差 \(\log_{10}r\)（m）',-.3,1,.1,.5),p('gap','Missed fixes in a row','続けて欠ける測位の数',0,12,1,4)]),
L('kf-gain','3. How much to believe the sensor','3. センサーをどれだけ信じるか',
 r"""Strip the filter to its core: one number that drifts at random, and one noisy reading at every step. The filter moves a fixed part \(K\) of the way toward each reading. Everything depends on choosing that part well.

Try: Drag the gold point to \(1\), then almost to \(0\), and compare the gold track with the thinnest line, which is the truth.

With \(K=1\) the filter copies the sensor and keeps all its noise. With a small \(K\) the track is smooth, but it arrives late, because it hardly listens. Between them lies a best gain, and its place depends on one ratio only: how fast the quantity drifts, \(Q\), against how noisy the sensor is, \(R\).

The Kalman filter finds this gain by itself. It starts knowing nothing, so its first gain is almost \(1\). Each step then adds \(Q\) to its variance and removes a share \(K\) of it. After a few steps the two balance. Writing the balance down gives a quadratic equation, and its positive root is the steady state on the right.

The bottom of the error curve is flat. That is good news for engineers: a gain that is a little off costs almost nothing, while one that is far off costs a great deal.""",
 r"""フィルターを芯だけにしてみましょう。でたらめに漂う数が 1 つあり、毎回、誤差のある読みが 1 つ届きます。フィルターは、読みの方へ決まった割合 \(K\) だけ動きます。すべてはこの割合の選び方で決まります。

試す：金色の点を \(1\) まで、次にほとんど \(0\) まで動かし、金色の線を、本当の値を表すいちばん細い線と比べてください。

\(K=1\) では、フィルターはセンサーを写すだけで、雑音もすべて残ります。\(K\) が小さいと線はなめらかですが、読みをほとんど聞かないので遅れて到着します。その間に最良の利得があり、その位置は 1 つの比だけで決まります。量の漂う速さ \(Q\) と、センサーの雑音の強さ \(R\) の比です。

カルマンフィルターは、この利得を自分で見つけます。最初は何も知らないので、最初の利得はほとんど \(1\) です。その後は 1 回ごとに、分散に \(Q\) が加わり、割合 \(K\) が取り除かれます。数回でこの 2 つがつり合います。つり合いの条件を書くと二次方程式になり、その正の解が、右のグラフの落ち着く値です。

誤差の曲線の谷底は平らです。これは技術者にとって良い知らせです。利得が少しずれてもほとんど損はなく、大きくずれたときだけ大きな損になります。""",
 [('Balance of the variance','分散のつり合い',r"P^-=\frac{P^-R}{P^-+R}+Q"),
  ('Steady variance before a look','測定前の分散',r"P^-=\tfrac12\left(Q+\sqrt{Q^2+4QR}\right)"),
  ('Steady gain','落ち着いた利得',r"K=\frac{P^-}{P^-+R}"),
  ('Ratio for a wanted gain','望む利得を与える比',r"\frac QR=\frac{K^2}{1-K}"),
  ('Error with a fixed gain','利得を固定したときの誤差',r"\frac{(1-K)^2Q+K^2R}{1-(1-K)^2}")],
 r"Let \(Q=1\) and \(R=4\). Then \(P^-=\tfrac12(1+\sqrt{1+16})=2.5616\) and \(K=2.5616/6.5616=0.3904\). The error that remains is \(KR=1.5616\), against \(4\) for a single reading. Check the ratio: \(0.3904^2/(1-0.3904)=0.25=Q/R\).",
 r"\(Q=1\)、\(R=4\) とします。\(P^-=\tfrac12(1+\sqrt{1+16})=2.5616\)、\(K=2.5616/6.5616=0.3904\) です。残る誤差は \(KR=1.5616\) で、読み 1 回だけの場合の \(4\) よりずっと小さくなります。比を確かめると、\(0.3904^2/(1-0.3904)=0.25=Q/R\) です。",
 r"The settled gain is the best constant one only if \(Q\) and \(R\) really stay the same. After a gap in the readings, or when the sensor suddenly gets worse, the full filter changes its gain for a while and then returns. The track above is one random example, so over 80 steps your gain may by luck do slightly better than the best one. The curve is the average over the long run.",
 r"落ち着いた利得が最良の一定値になるのは、\(Q\) と \(R\) が本当に変わらないときだけです。読みが途切れた後や、センサーが急に悪くなったときには、本来のフィルターは利得をしばらく変えてから元に戻します。上の線は乱数による 1 つの例なので、80 回の間では、あなたの利得がたまたま最良の利得より少し良くなることもあります。曲線の方は長い目で見た平均です。",
 'The sensor becomes much noisier. Should the gain go up or down?','センサーの雑音がずっと強くなりました。利得は上げるべきですか、下げるべきですか？',
 r"Down: the readings say less, so the filter should lean more on its own prediction.",r"下げるべきです。読みから得られる情報が減るので、フィルターは自分の予測をより重く見るべきです。",
 [p('q',r'Drift, \(\log_{10}Q\)',r'漂い \(\log_{10}Q\)',-2,2,.1,0),p('r',r'Sensor noise, \(\log_{10}R\)',r'センサーの雑音 \(\log_{10}R\)',-2,2,.1,.6),p('k',r'Your gain \(K\)',r'あなたの利得 \(K\)',.02,1,.01,.12)])])
