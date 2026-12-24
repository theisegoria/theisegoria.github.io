# Addition by hand: CT scanners (exec'd by build.py). All three labs are 3D.
add_expansion('ct-scanners','CT scanners: a slice from shadows','CT スキャナー：影から断面をつくる',r'A CT scanner spins an X-ray tube round the body, records about a thousand shadows in a fraction of a second, and computes from them the slice that cast them. The first experiment runs the machine, the second turns shadows into a picture, and the third shows what the numbers in that picture mean, how they become shades of gray, and what they cost in dose.',r'CT スキャナーは、X 線管を体のまわりで回し、1 秒の何分の 1 かの間におよそ 1000 枚の影を記録して、その影をつくった断面を計算で求めます。1 つ目の実験では装置を動かし、2 つ目では影を画像に変え、3 つ目では、その画像の数値が何を意味し、どのように灰色の濃淡になり、どれだけの線量を要するのかを見ます。','engineering',r'the exponential function and logarithm, integrals along a line, the Fourier transform',r'指数関数と対数、線に沿った積分、フーリエ変換','Kak and Slaney · Principles of Computerized Tomographic Imaging (chapters 3 and 4)','https://engineering.purdue.edu/~malcolm/pct/pct-toc.html',[
L('ct-gantry','1. Spin the source, collect shadows','1. 線源を回して影を集める',
 r"""An ordinary X-ray picture is a shadow. Everything along each ray is added together, so ribs, heart and spine lie on top of one another. A CT scanner takes about a thousand such shadows from all round the body, in a third of a second, and computes from them the one slice that could have cast them all.

Try: Drag the gold ball round the ring, then press Spin the gantry and watch the sinogram fill.

Behind the cover is a drum about 1.6 m across. On one side sits the X-ray tube, in which electrons driven by 80 to 140 kV strike a tungsten track on a spinning anode, so that the heat is spread round a ring instead of a point. A collimator trims the rays to a flat fan. Opposite, an arc of nearly nine hundred detector channels, centered on the focal spot, measures what is left of every ray. Power and data cross to the turning drum through brass slip rings at the back, so it never has to stop and unwind its cables.

Each thin layer of tissue removes a fixed fraction of the rays that reach it, so the intensity falls exponentially, and the logarithm \(p=-\ln(I/I_0)\) is simply the sum of \(\mu\,ds\) along the ray. The logarithm turns a product into a sum, and sums along lines are something mathematics can undo. Through the longest path in a head, only one or two photons in a hundred arrive.

A ray in the fan is also a ray in an ordinary parallel shadow, taken from a slightly different direction. Half a turn plus the width of the fan therefore already contains every line through the slice, and a scanner in a hurry, imaging a moving heart, can stop there.""",
 r"""ふつうの X 線写真は影です。1 本の線に沿ったものがすべて足し合わされるので、肋骨も心臓も背骨も重なって写ります。CT スキャナーは、このような影を体のまわりのあらゆる向きから、3 分の 1 秒ほどの間におよそ 1000 枚集め、それらすべての影をつくりうるただ 1 つの断面を計算で求めます。

試す：金色の球をドラッグしてリングに沿って回し、次に「ガントリを回す」を押して、サイノグラムが埋まっていくのを見てください。

カバーの内側には、直径およそ 1.6 m の回転体があります。一方の側にあるのが X 線管です。80 から 140 kV で加速した電子が、回転する陽極のタングステンの帯に当たり、熱は 1 点ではなく輪の上に広がります。コリメーターが線を平らな扇形に絞ります。向かい側では、焦点を中心とする円弧に並んだ 900 近い検出器のチャンネルが、1 本ごとに残った線の量を測ります。電力とデータは裏側の真鍮のスリップリングを通して受け渡すので、ケーブルをほどくために止まる必要がありません。

組織の薄い層は、そこに届いた線の一定の割合を取り除きます。そのため強さは指数関数的に減り、対数 \(p=-\ln(I/I_0)\) は、線に沿った \(\mu\,ds\) の単純な合計になります。対数が積を和に変えるのです。そして線に沿った和なら、数学で元に戻せます。頭部でいちばん長い経路を通り抜ける光子は、100 個に 1、2 個です。

扇の中の 1 本の線は、わずかに違う方向から撮ったふつうの平行な影の中の 1 本でもあります。ですから、半回転に扇の広がりを足しただけで、断面を通るすべての線がそろいます。動く心臓を撮るときのように急ぐ場合、スキャナーはそこで止めることができます。""",
 [('What a ray measures','1 本の線が測るもの',r"\begin{aligned}I&=I_0\,e^{-p}\\p&=\int\mu\,ds\end{aligned}"),
  ('A fan ray as a parallel ray','扇の線を平行な線と見る',r"\begin{aligned}\theta&=\beta-\varphi\\s&=R\sin\varphi\end{aligned}"),
  ('Width of the scan field','撮影できる円の直径',r"D=2R\sin\varphi_{\max}"),
  ('Acceleration of the tube','X 線管の加速度',r"a=\omega^2R=\frac{4\pi^2R}{T^2}")],
 r'At 70 keV water has \(\mu=0.194\) per centimeter. A ray through 15 cm of water has \(p=0.194\times15=2.91\), so \(e^{-2.91}=5.4\%\) of the photons arrive. Adding 12 mm of cortical bone, with \(\mu=0.50\) per centimeter, raises \(p\) by 0.60 and leaves 3.0%. The tube circles at \(R=0.54\) m once in 0.35 s: \(\omega=17.95\) rad/s, a speed of 9.7 m/s and an acceleration of \(174\ \mathrm{m/s^2}\), 17.7 times gravity. A fan of \(\pm27.2^\circ\) covers a circle \(2\times0.54\times\sin27.2^\circ=0.494\) m across.',
 r'70 keV では、水の \(\mu\) は 1 cm あたり 0.194 です。水 15 cm を通る線では \(p=0.194\times15=2.91\) なので、届く光子は \(e^{-2.91}=5.4\%\) です。\(\mu\) が 1 cm あたり 0.50 の皮質骨 12 mm を加えると、\(p\) は 0.60 増え、残りは 3.0% になります。X 線管は \(R=0.54\) m の円を 0.35 s で 1 周します。\(\omega=17.95\) rad/s、速さは 9.7 m/s、加速度は \(174\ \mathrm{m/s^2}\) で、重力の 17.7 倍です。\(\pm27.2^\circ\) の扇は、直径 \(2\times0.54\times\sin27.2^\circ=0.494\) m の円を覆います。',
 r'The model uses a single photon energy of 70 keV. A real tube gives a spectrum: soft rays are lost first, the beam hardens as it goes, and \(p\) grows a little more slowly than the thickness, which scanners correct for. Scattered photons are left out. The distances and the number of channels follow published clinical geometry; the arrangement of parts on the drum varies between machines.',
 r'このモデルでは、光子のエネルギーを 70 keV の 1 つだけとしています。実際の X 線管はスペクトルを出します。軟らかい線から先に失われ、線束は進むにつれて硬くなり、\(p\) は厚さよりわずかにゆっくり増えます。スキャナーはこれを補正しています。散乱した光子は省いています。距離とチャンネル数は公表された臨床用装置の値に従っていますが、回転体の上の部品の並びは装置によって異なります。',
 'Why does the scanner take the logarithm of every reading before it does anything else?','スキャナーが、何よりも先にすべての測定値の対数をとるのはなぜですか？',
 r'The intensity is a product of many small transmission factors, one per layer. Its logarithm is a sum, \(-\ln(I/I_0)=\int\mu\,ds\), so two objects crossed one after the other simply add. Only after that step is a shadow a line integral of the slice, which is what the reconstruction needs.',
 r'強さは、層ごとの小さな透過率をすべて掛け合わせた積です。その対数は和 \(-\ln(I/I_0)=\int\mu\,ds\) になるので、続けて通る 2 つの物は単純に足し算になります。この段階を経てはじめて、影は断面の線積分となり、再構成に使えます。',
 [p('b',r'Source angle \(\beta\) (degrees)',r'線源の角度 \(\beta\)（度）',0,360,1,35),p('z','Slice height in the head (mm)','頭部の断面の高さ（mm）',-60,85,1,13),p('T',r'Time per turn \(T\) (s)',r'1 回転の時間 \(T\)（s）',0.25,1,0.01,0.35)]),
L('ct-reconstruct','2. Smearing shadows back','2. 影を塗り戻す',
 r"""Given every shadow, how do you get the object back? The first idea is to smear each shadow straight across the picture, in the direction its rays came from, and to add up all the smears. Where something dense lies, the smears cross and pile up. It almost works: the shapes appear, but buried under a thick blur.

Try: Press Smear back. Then set the filter to None, and with the ramp on again lower the number of directions.

The blur has an exact form. One point, smeared back from every direction, becomes a peak that falls only as \(1/r\), because the same smears are spread over circles of growing circumference. Every point of the slice wears that skirt. The cure is applied to the shadows before they are smeared: each is convolved with a short kernel, a positive spike with negative flanks. The negative parts carve away exactly the skirts that the positive parts would leave.

The reason is geometry in frequency space. The Fourier transform of one shadow is one spoke through the center of the picture’s two-dimensional transform. A thousand spokes crowd together at the hub and thin out toward the rim, so low frequencies are counted too often, in proportion to \(1/|\nu|\). Multiplying each spoke by \(|\nu|\), the ramp, makes the coverage even. The ramp also amplifies the finest detail most, and noise with it, so scanners offer softer kernels for brain and sharper ones for bone.

The number of directions matters as well. Smears from neighboring directions must overlap out to the edge of the picture, which asks for about \(\tfrac{\pi}{2}n\) directions for \(n\) picture elements across. With fewer, the gaps show as streaks that radiate from the densest objects.""",
 r"""すべての影が手に入ったとして、どうすれば元の物体を取り戻せるでしょうか。最初に思いつくのは、それぞれの影を、線が来た方向にまっすぐ画像の上へ塗り広げ、全部を足し合わせることです。密なものがある所では、塗った帯が交わって積み重なります。これはほとんどうまくいきます。形は現れますが、厚いぼけに埋もれています。

試す：「塗り戻す」を押してください。次にフィルターを「なし」にし、さらにランプに戻してから方向の数を減らしてください。

このぼけは正確な形をもちます。1 つの点をあらゆる方向から塗り戻すと、\(1/r\) でしか下がらない峰になります。同じ数の帯が、しだいに大きくなる円周に広がるからです。断面のどの点も、この裾をまとっています。対策は、塗り広げる前の影に施します。正の鋭い峰の両側に負の部分をもつ短い核を、それぞれの影に畳み込むのです。負の部分が、正の部分の残すはずだった裾をちょうど削り取ります。

理由は周波数空間の幾何にあります。1 枚の影のフーリエ変換は、画像の 2 次元変換の中心を通る 1 本のスポークです。1000 本のスポークは中心で込み合い、外側ではまばらになるので、低い周波数は \(1/|\nu|\) に比例して数えすぎになります。各スポークに \(|\nu|\) を掛けるランプフィルターで、これが均一になります。ランプは最も細かい部分をいちばん強め、雑音も一緒に強めます。そのためスキャナーには、脳用の軟らかい核と骨用の鋭い核が用意されています。

方向の数も大切です。隣り合う方向の帯は、画像の端まで重なり合わなければなりません。そのためには、一辺が \(n\) 画素なら約 \(\tfrac{\pi}{2}n\) 方向が必要です。それより少ないと、すき間が、最も密なものから放射状に伸びる筋になって現れます。""",
 [('One spoke per shadow','影 1 枚がスポーク 1 本',r"\hat p(\theta,\nu)=\hat f(\nu\cos\theta,\ \nu\sin\theta)"),
  ('The ramp filter','ランプフィルター',r"\hat q(\theta,\nu)=|\nu|\,\hat p(\theta,\nu)"),
  ('Backprojection','逆投影',r"\begin{aligned}f(x,y)&=\int_0^{\pi}q(\theta,s)\,d\theta\\s&=x\cos\theta+y\sin\theta\end{aligned}"),
  ('The sampled kernel','標本化した核',r"\begin{aligned}h_0&=\frac{1}{4\tau^2}\\h_n&=-\frac{1}{(\pi n\tau)^2}\ \ (n\ \text{odd})\\h_n&=0\ \ (n\ \text{even},\ n\ne0)\end{aligned}")],
 r'With detector spacing \(\tau=1\) mm \(=0.1\) cm the kernel is \(h_0=25\), \(h_{\pm1}=-10.13\), \(h_{\pm2}=0\), \(h_{\pm3}=-1.13\) per square centimeter. Its sum is zero, since \(2\times10.13\times(1+\tfrac19+\tfrac1{25}+\cdots)=2\times10.13\times\tfrac{\pi^2}{8}=25\): a shadow that is flat over a wide stretch is filtered to nothing, and only its changes are smeared back. For a picture 200 elements across, sharp to the last element, the rule asks for about \(\tfrac{\pi}{2}\times200=314\) directions; clinical scanners take around a thousand.',
 r'検出器の間隔が \(\tau=1\) mm \(=0.1\) cm のとき、核は 1 平方 cm あたり \(h_0=25\)、\(h_{\pm1}=-10.13\)、\(h_{\pm2}=0\)、\(h_{\pm3}=-1.13\) です。\(2\times10.13\times(1+\tfrac19+\tfrac1{25}+\cdots)=2\times10.13\times\tfrac{\pi^2}{8}=25\) なので、合計は 0 です。広い範囲で平らな影はフィルターで消え、変化だけが塗り戻されます。一辺 200 画素の画像を 1 画素まで鮮明にするには、目安として約 \(\tfrac{\pi}{2}\times200=314\) 方向が必要です。臨床用のスキャナーは 1000 前後の方向をとります。',
 r'The projections here are parallel and free of noise, at up to 180 directions; a scanner works with fan or cone beams, along a helix, and most now refine the picture by iterative or learned methods as well. The slice is blurred by about 3 mm first, as the finite resolution of a scanner would blur it, so 180 directions already look clean. The relief uses stretched contrast: real soft tissues differ by only a few percent. Without the filter the picture is rescaled so that its peak fits the frame.',
 r'ここでの投影は平行で雑音がなく、方向は最大 180 です。実際のスキャナーは扇形や円錐形の線束を使い、らせん状に撮影し、今ではその多くが反復法や学習による方法でも画像を整えます。断面は、スキャナーの分解能の限界に合わせてあらかじめ約 3 mm ぼかしてあるので、180 方向でも十分きれいに見えます。起伏の図では差を広げています。実際の軟部組織どうしの違いは数パーセントにすぎません。フィルターなしの画像は、頂上が枠に収まるように縮尺を変えています。',
 'Why can the filtered shadows contain negative numbers, when no tissue attenuates less than nothing?','減弱が負の組織などないのに、フィルターをかけた影に負の数が現れてよいのはなぜですか？',
 r'A filtered shadow is not a picture of anything; it is an instruction for what to add along each line. The negative flanks are there to cancel the skirts laid down by smears from other directions. When all directions are added, positive and negative parts combine to the true, non-negative attenuation.',
 r'フィルターをかけた影は何かの絵ではなく、それぞれの線に沿って何を足すかの指示です。負の部分は、ほかの方向から塗られた帯が残す裾を打ち消すためにあります。すべての方向を足し合わせると、正と負の部分が合わさって、負にならない本当の減弱になります。',
 [p('n',r'Directions \(N\)',r'方向の数 \(N\)',4,180,1,180),c('filt','Filter','フィルター',0,2,1,1,[['None','なし'],['Ramp','ランプ'],['Ramp, smoothed','平滑化ランプ']]),c('obj','Object','対象',0,1,1,0,[['Head slice','頭部の断面'],['Three pins','3 本のピン']]),p('th',r'Shadow shown \(\theta\) (degrees)',r'表示する影の方向 \(\theta\)（度）',0,179,1,40)]),
L('ct-hounsfield','3. Numbers, windows and dose','3. 数値とウィンドウと線量',
 r"""What the scanner delivers is a number for every small box of tissue: how strongly it attenuates compared with water, in thousandths. On this scale, named after Godfrey Hounsfield, water is 0 and air is \(-1000\). Fat lies near \(-100\), brain between 20 and 45, a fresh clot between 50 and 75, and dense bone above 500.

Try: Drag the gold ball down through the head, press Bone and then Brain, and finally lower the dose.

The numbers span about three thousand steps, far more than a screen can show as separate grays or an eye can tell apart. The reader therefore chooses a window: a center \(C\) and a width \(W\). Everything below the window is black, everything above it is white, and the gray scale is spent on what lies between. In a brain window 80 HU wide, the 13 HU between gray and white matter are a sixth of the scale. In a bone window 2000 HU wide they are less than one percent, and the brain turns to a single gray. Nothing in the data has changed.

Every value rests on a finite number of photons, and a count of \(N\) photons fluctuates by \(\sqrt N\). The noise therefore falls as one over the square root of the dose, and of the slice thickness, since a thinner slice collects fewer photons. To halve the grain you need four times the dose.

Dose is reported in two steps. The index \(\mathrm{CTDI_{vol}}\) is the average dose the same settings would give inside a standard plastic cylinder, and its product with the scanned length is the dose–length product. A factor \(k\) for the body region turns that into an effective dose, about 2 mSv for a head. It is a figure for comparing examinations, not the risk of one person.""",
 r"""スキャナーが出すのは、組織の小さな箱 1 つごとの数値です。水と比べてどれだけ強く減弱させるかを、1000 分の 1 単位で表します。ゴッドフリー・ハウンズフィールドの名をとったこの尺度では、水が 0、空気が \(-1000\) です。脂肪は \(-100\) 付近、脳は 20 から 45、新しい血腫は 50 から 75、密な骨は 500 より上です。

試す：金色の球をドラッグして頭部を下へ進み、「骨」と「脳」を順に押し、最後に線量を下げてください。

数値の幅はおよそ 3000 段あり、画面が別々の灰色として示せる数も、目が見分けられる数もはるかに超えています。そこで読む人はウィンドウ、つまり中心 \(C\) と幅 \(W\) を選びます。ウィンドウより下はすべて黒、上はすべて白になり、灰色の階調はその間にだけ使われます。幅 80 HU の脳のウィンドウでは、灰白質と白質の差 13 HU は階調の 6 分の 1 を占めます。幅 2000 HU の骨のウィンドウでは 1% に満たず、脳は 1 つの灰色になります。データは何も変わっていません。

どの値も有限の数の光子に基づいていて、\(N\) 個の光子の計数は \(\sqrt N\) だけゆらぎます。そのため雑音は、線量の平方根に反比例して小さくなります。薄い断面ほど集まる光子が少ないので、断面の厚さの平方根にも反比例します。粒状の雑音を半分にするには、4 倍の線量が要ります。

線量は 2 段階で表します。指標 \(\mathrm{CTDI_{vol}}\) は、同じ設定で標準のプラスチック円柱の中に生じる平均の線量で、これに撮影した長さを掛けたものが線量長さ積です。体の部位ごとの係数 \(k\) を掛けると実効線量になり、頭部ではおよそ 2 mSv です。これは検査どうしを比べるための値で、1 人の人の危険度ではありません。""",
 [('CT number','CT 値',r"\mathrm{HU}=1000\,\frac{\mu-\mu_{\rm water}}{\mu_{\rm water}}"),
  ('Gray level','灰色の濃さ',r"g=\frac{\mathrm{HU}-(C-W/2)}{W}\ \ (0\le g\le1)"),
  ('Noise','雑音',r"\sigma\propto\frac{1}{\sqrt{\mathrm{dose}\times h}}"),
  ('Dose–length product','線量長さ積',r"\mathrm{DLP}=\mathrm{CTDI_{vol}}\times L"),
  ('Effective dose','実効線量',r"E=k\,\mathrm{DLP}")],
 r'In the brain window, \(C=35\) and \(W=80\), the screen runs from \(-5\) to 75 HU. Gray matter at 40 is drawn at \((40+5)/80=0.56\) of full white, white matter at 27 at 0.40, cerebrospinal fluid at 12 at 0.21 and the clot at 68 at 0.91. At \(\mathrm{CTDI_{vol}}=56\) mGy and 5 mm slices the noise here is 4 HU, so gray and white matter differ by \(13/4=3.3\) times the noise. At a quarter of the dose, 14 mGy, the noise is 8 HU and the ratio is 1.6. A scan 16 cm long at 56 mGy has \(\mathrm{DLP}=896\) mGy cm and \(E=0.0021\times896=1.9\) mSv.',
 r'脳のウィンドウ、\(C=35\)、\(W=80\) では、画面は \(-5\) から 75 HU までを示します。40 の灰白質は真っ白の \((40+5)/80=0.56\)、27 の白質は 0.40、12 の髄液は 0.21、68 の血腫は 0.91 の明るさで描かれます。\(\mathrm{CTDI_{vol}}=56\) mGy、断面の厚さ 5 mm のとき、ここでの雑音は 4 HU なので、灰白質と白質の差は雑音の \(13/4=3.3\) 倍です。線量を 4 分の 1 の 14 mGy にすると、雑音は 8 HU、比は 1.6 になります。56 mGy で 16 cm の長さを撮ると、\(\mathrm{DLP}=896\) mGy cm、\(E=0.0021\times896=1.9\) mSv です。',
 r'CT numbers of tissues are ranges that overlap and shift with tube voltage; one typical value is used for each here. The noise is set to a representative 4 HU at 56 mGy and 5 mm, and real noise also depends on the size of the head and the kernel. The factor \(k=0.0021\ \mathrm{mSv/(mGy\,cm)}\) is for an adult head with the older ICRP 60 weights; published values with newer weights run from 0.0014 to 0.0020. This page explains the physics and is not a guide to reading scans.',
 r'組織の CT 値には幅があり、互いに重なり、管電圧によっても変わります。ここでは組織ごとに典型的な値を 1 つ使っています。雑音は、56 mGy、5 mm で代表的な 4 HU になるように決めてあり、実際の雑音は頭の大きさや再構成の核にもよります。係数 \(k=0.0021\ \mathrm{mSv/(mGy\,cm)}\) は、古い ICRP 60 の荷重係数による成人頭部の値で、新しい係数による値は 0.0014 から 0.0020 と報告されています。このページは物理の説明であり、読影の手引きではありません。',
 'A 5 mm slice is replaced by a 1.25 mm slice at the same dose. What happens to the noise, and what is gained?','線量を変えずに、厚さ 5 mm の断面を 1.25 mm の断面に替えます。雑音はどうなり、何が得られますか？',
 r'Each box now collects a quarter of the photons, so the noise doubles. What is gained is sharpness across the slice: small or sloping structures are no longer averaged with their neighbors. This is why thin slices are used for bone, where contrast is huge, and thick ones for brain.',
 r'1 つの箱に集まる光子が 4 分の 1 になるので、雑音は 2 倍になります。得られるのは、断面の厚さ方向の鮮明さです。小さな構造や傾いた構造が、隣と平均されなくなります。差が非常に大きい骨には薄い断面を、脳には厚い断面を使うのはこのためです。',
 [p('z','Height of the slice (mm)','断面の高さ（mm）',-60,96,1,10),p('x','Second cut (mm)','もう一方の切り口（mm）',-80,80,1,4),p('C',r'Window center \(C\) (HU)',r'ウィンドウの中心 \(C\)（HU）',-600,700,5,35),p('W',r'Window width \(W\) (HU)',r'ウィンドウの幅 \(W\)（HU）',40,2500,10,80),p('D',r'Dose \(\mathrm{CTDI_{vol}}\) (mGy)',r'線量 \(\mathrm{CTDI_{vol}}\)（mGy）',5,80,1,56),p('h',r'Slice thickness \(h\) (mm)',r'断面の厚さ \(h\)（mm）',1,5,0.5,5)])])
