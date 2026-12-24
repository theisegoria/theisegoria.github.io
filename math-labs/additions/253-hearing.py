# Addition by hand: hearing (exec'd by build.py). All three labs are 3D.
add_expansion('hearing','Hearing: from the eardrum to the nerve','聴覚：鼓膜から神経まで',r"""At the faintest sound you can hear, the bones of the middle ear move by less than the width of an atom. At the loudest you can bear, the pressure is a million times greater. Between the two lies one of the finest instruments known, and it is built from a scrap of skin, three bones that would fit on a fingernail, a coiled tube of salt water, and some fifteen thousand cells that never grow back.

Sound has three problems to solve on its way to the nerve. It must get from air into water, which throws nearly all of it back. It must be sorted by pitch, so that a voice can be told from a violin. And the sorted motion must be turned into an electrical signal, fast enough to follow it cycle by cycle.

The ear solves each with mechanics you can take apart: a lever and a pair of pistons, a membrane whose stiffness changes along its length, and a trapdoor on a spring. These experiments open all three.""",r"""聞こえる最も小さな音では、中耳の骨の動きは原子 1 個の幅より小さくなります。耐えられる最も大きな音では、圧力はその 100 万倍です。この間をつなぐのは、知られている中でも最も精密な装置の一つで、皮膚の切れ端、爪の上に載る 3 つの骨、塩水の入った巻いた管、そして二度と生え変わらない約 1 万 5 千個の細胞でできています。

音が神経へ届くまでには、解かなければならない問題が 3 つあります。空気から水へ入らなければなりませんが、水は音のほとんどを跳ね返します。声とバイオリンを聞き分けられるように、高さごとに分けなければなりません。そして、分けられた動きを、1 周期ごとに追いつける速さで電気の信号に変えなければなりません。

耳はそれぞれを、分解して調べられる力学で解いています。てこと 2 つのピストン、長さに沿って硬さの変わる膜、そしてばねのついた落とし戸です。ここでの実験では、この 3 つをすべて開いて見ます。""",'physics','Sound pressure and decibels, impedance, resonance and waves, Boltzmann factors','音圧とデシベル、インピーダンス、共鳴と波、ボルツマン因子','R. Fettiplace · Hair cell transduction, tuning and synaptic transmission in the mammalian cochlea, Comprehensive Physiology 7 (2017) 1197–1227 (open access)','https://pmc.ncbi.nlm.nih.gov/articles/PMC5658794/',[
L('he-middle-ear','1. Three tiny bones','1. 3 つの小さな骨',
 r"""Shout at a lake and the fish hear almost nothing: a thousandth of the sound enters the water, and the rest bounces off. The inner ear is filled with salt water, so without help you would be as deaf to the air as the fish. The help is the middle ear, a transformer for pressure.

Try: Shrink the working area of the drum or change the lever, then drag the gold point to see at which pitch the chain works best.

Most of the gain comes from two pistons of different size. The eardrum gathers force over about 55 square millimeters, and the bones hand nearly all of it to the footplate of the stirrup, which covers only 3. The same force on an area eighteen times smaller is a pressure eighteen times greater. The hammer’s arm is also longer than the anvil’s, about 1.3 to 1, and that lever adds the rest.

An ideal chain would multiply pressure by 24, or 27 decibels. Measured in human ears the gain comes near that only around one kilohertz. Below, the drum and ligaments are too stiff to follow; above, the bones are too heavy.""",
 r"""湖に向かって叫んでも、魚にはほとんど聞こえません。水に入るのは音の 1000 分の 1 ほどで、残りは跳ね返ります。内耳は塩水で満たされているので、助けがなければ、私たちも魚と同じくらい空気の音が聞こえないはずです。その助けが中耳、つまり圧力の変換器です。

試す：鼓膜の働く面積を小さくしたり、てこを変えたりしてから、金色の点をドラッグして、どの高さの音で最もよく働くかを見てください。

増幅の大部分は、大きさの違う 2 つのピストンから生まれます。鼓膜は約 55 平方ミリメートルで力を集め、骨はそのほとんどを、わずか 3 平方ミリメートルのアブミ骨の底板に渡します。同じ力が 18 分の 1 の面積にかかると、圧力は 18 倍になります。ツチ骨の腕はキヌタ骨の腕より長く、比は約 1.3 対 1 で、このてこが残りを加えます。

理想的な連なりなら、圧力は 24 倍、つまり 27 デシベル大きくなります。人の耳で測ると、これに近づくのは 1 キロヘルツ付近だけです。それより低い音では鼓膜と靱帯が硬すぎてついていけず、高い音では骨が重すぎます。""",
 [('Ideal pressure gain','理想的な圧力の増幅',r"\frac{p_{\rm fluid}}{p_{\rm air}}=\frac{A_{\rm drum}}{A_{\rm plate}}\cdot\frac{l_{\rm hammer}}{l_{\rm anvil}}"),
  ('In decibels','デシベルで表すと',r"G=20\log_{10}\frac{p_{\rm fluid}}{p_{\rm air}}"),
  ('Energy crossing a boundary','境界を越えるエネルギー',r"T=\frac{4Z_1Z_2}{(Z_1+Z_2)^2}"),
  ('Shape of the measured gain','測定された増幅の形',r"\frac{p_{\rm fluid}}{p_{\rm air}}=\frac{2\,g_{\max}}{f/f_0+f_0/f}"),
  ('Swing of the stirrup','アブミ骨の振れ幅',r"x=\frac{p_{\rm fluid}}{2\pi f\,Z_cA_{\rm plate}}")],
 r'A conversation reaches the ear at about 60 dB, a pressure of 20 mPa. The drum turns that into a force of 1.1 μN. Ideally the pressure in the inner ear would be \(18.3\times1.3=23.8\) times larger; the measured gain at 1 kHz is 14.7, or 23.4 dB, giving 0.29 Pa. The stirrup answers with a swing of 0.74 nm, a few atoms wide. With no middle ear, only 0.11% of the sound energy would pass from air to water.',
 r'会話の音は約 60 dB、20 mPa の圧力で耳に届きます。鼓膜はそれを 1.1 μN の力に変えます。理想的には、内耳の圧力は \(18.3\times1.3=23.8\) 倍になります。1 kHz で測定された増幅は 14.7 倍、つまり 23.4 dB で、0.29 Pa になります。アブミ骨の振れ幅は 0.74 nm、原子数個分です。中耳がなければ、空気から水へ移る音のエネルギーは 0.11% だけです。',
 r'The measured curve is simplified to one peak, 23.5 dB at 1.2 kHz, with slopes of 6 dB an octave on each side, as reported for human temporal bones; real ears differ by several decibels, and the drum moves in patches at high pitch. Drum areas quoted as effective run from about 40 to 60 mm²; 55 is used here. Changing the area or the lever scales the whole curve, which is an assumption. The joints are treated as rigid, although the one between hammer and anvil gives a little.',
 r'測定された曲線は、人の側頭骨での報告に合わせて、1.2 kHz で 23.5 dB の一つの山と、両側の 1 オクターブあたり 6 dB の傾きに単純化しています。実際の耳には数デシベルの個人差があり、高い音では鼓膜が部分ごとに別々に動きます。鼓膜の有効面積として挙げられる値は約 40 から 60 mm² で、ここでは 55 を使っています。面積やてこを変えると曲線全体が比例して変わるとしていますが、これは仮定です。関節は固いものとして扱っていますが、ツチ骨とキヌタ骨の間の関節は実際には少し動きます。',
 'The eardrum gathers no extra energy from the bones. How can the pressure in the inner ear be greater than the pressure in the air?','鼓膜は骨からエネルギーを余分に受け取るわけではありません。内耳の圧力が空気の圧力より大きくなれるのはなぜですか？',
 r'Pressure is force per area, not energy. The bones carry the same force to a plate eighteen times smaller, so its pressure is eighteen times larger, and the plate sweeps through a correspondingly smaller volume. Energy is only passed on; what improves is the match between a light, yielding medium and a heavy, stiff one.',
 r'圧力はエネルギーではなく、面積あたりの力です。骨は同じ力を 18 分の 1 の面積の板へ運ぶので、圧力は 18 倍になり、その分だけ板が押しのける体積は小さくなります。エネルギーは受け渡されるだけです。良くなるのは、軽くて動きやすい媒質と、重くて動きにくい媒質との整合です。',
 [p('A','Working area of the eardrum (mm²)','鼓膜の働く面積（mm²）',20,70,1,55),p('lev','Lever ratio','てこの比',1,1.6,0.05,1.3),p('f','Frequency (Hz)','周波数（Hz）',100,8000,50,1000),p('dB','Sound level (dB)','音の強さ（dB）',20,110,1,60)]),
L('he-cochlea','2. A frequency analyzer rolled into a snail','2. 巻き貝の形をした周波数分析器',
 r"""Behind the oval window lies a tube 35 millimeters long, coiled two and a half times to fit inside the skull. A partition runs down its middle, and part of that partition, the basilar membrane, is free to move. At the entrance it is narrow and stiff. By the tip it is three times wider and about a hundred times more yielding.

Try: Unroll the snail with the first slider, then drag the gold point to send tones of different pitch along it.

When the stirrup pushes, the whole channel answers with a wave along the membrane. It sets out fast and long. As the membrane softens, the wave slows, shortens and grows, until it reaches the place whose natural frequency is its own. There it gives up its energy and stops. High tones die near the entrance; low ones travel to the tip.

So pitch becomes position. Hair cells sit along the whole length, and each reports only what happens at its own address. The outer ones do more than listen: they push in time with the wave and sharpen the peak. Loud noise and age destroy them first.""",
 r"""卵円窓の奥には、長さ 35 ミリメートルの管が、頭骨に収まるように 2 回半巻かれています。中央には仕切りが走り、その一部である基底膜は自由に動けます。入口では狭くて硬く、先端では幅が 3 倍に広がり、約 100 倍も動きやすくなっています。

試す：最初のスライダーで巻き貝をまっすぐに伸ばし、金色の点をドラッグして、いろいろな高さの音を送ってください。

アブミ骨が押すと、管全体が膜を伝わる波で応えます。波は速く長い形で出発します。膜が柔らかくなるにつれて、遅く、短く、大きくなり、固有振動数が自分と同じ場所に着きます。そこでエネルギーを渡して止まります。高い音は入口の近くで消え、低い音は先端まで進みます。

こうして音の高さは場所に変わります。有毛細胞は全長に並び、それぞれが自分の番地で起こることだけを伝えます。外側の有毛細胞は聞くだけではありません。波に合わせて押し、ピークを鋭くします。大きな騒音や加齢で最初に失われるのは、この細胞です。""",
 [('Map from place to pitch','場所と高さの対応',r"f(x)=165.4\,\bigl(10^{\,2.1(1-x/L)}-0.88\bigr)"),
  ('Partition at one place','一か所での仕切り',r"Z(x)=S(x)-m\omega^2+2i\zeta m\omega_r\omega"),
  ('Long-wave equation','長波の方程式',r"\frac{d^2p}{dx^2}+k^2p=0"),
  ('Local wave number','その場所の波数',r"k^2(x)=\frac{2\rho\,\omega^2}{H\,Z(x)}"),
  ('Wave along the membrane','膜を伝わる波',r"w\propto\frac{1}{Z\sqrt k}\,e^{-i\int_0^xk\,dx'}")],
 r'A tone of 1 kHz has its place at \(35\,[1-\tfrac{1}{2.1}\log_{10}(1000/165.4+0.88)]=21.0\) mm from the entrance, a little past the middle. The next octave up, 2 kHz, peaks 4.6 mm nearer the entrance, at 16.4 mm. The strip runs from about 20 Hz at the tip to 20.7 kHz at the entrance. With healthy outer hair cells the peak of the model wave at 1 kHz is 2.8 mm wide at half height; without them it is more than twice as wide and a third as high.',
 r'1 kHz の音の場所は、入口から \(35\,[1-\tfrac{1}{2.1}\log_{10}(1000/165.4+0.88)]=21.0\) mm で、真ん中を少し過ぎたところです。1 オクターブ上の 2 kHz は、入口に 4.6 mm 近い 16.4 mm にピークがあります。膜は、先端の約 20 Hz から入口の 20.7 kHz までを受け持ちます。外有毛細胞が健康なら、1 kHz のモデルの波のピークは、半分の高さで幅 2.8 mm です。失われると、幅は 2 倍以上になり、高さは 3 分の 1 になります。',
 r'The place map is Greenwood’s fit to human data. The wave comes from a one-dimensional model with constant mass and channel height, in which outer hair cells simply reduce the damping. Real amplification is nonlinear: it acts mainly on faint sounds, raises them by 40 to 60 dB and sharpens the peak far more than shown. The channel is drawn as one open trough; in life a roof and two more membranes divide it into three. A small opening at the tip joins the upper and lower channels.',
 r'場所の対応は、グリーンウッドが人のデータに合わせた式です。波は、質量と管の高さを一定とした 1 次元のモデルから求め、外有毛細胞は減衰を小さくするだけとしています。実際の増幅は非線形で、主に小さな音に働いて 40 から 60 dB 大きくし、ピークを図よりはるかに鋭くします。管は一つの開いた溝として描いていますが、実際には天井と、さらに 2 枚の膜が 3 つに分けています。先端の小さな穴が、上と下の管をつないでいます。',
 'Hearing loss from noise usually begins at high pitch. How does the traveling wave help to explain this?','騒音による難聴は、ふつう高い音から始まります。進行波はこれをどう説明しますか？',
 r'Every wave, whatever its pitch, enters at the base and has to pass the cells tuned to high tones before it reaches its own place. Those cells are shaken by all sounds and work hardest, so they wear out first. The ear canal adds to it by boosting sounds of a few kilohertz.',
 r'どの高さの波も入口から入り、自分の場所に着く前に、高い音に合った細胞のそばを通らなければなりません。その細胞はあらゆる音に揺さぶられ、最もよく働くので、最初に傷みます。外耳道が数キロヘルツの音を強めることも加わります。',
 [p('u','Unroll the cochlea','蝸牛を伸ばす',0,1,0.02,0),p('o1','Tone (octaves above or below 1 kHz)','音（1 kHz から何オクターブ上か下か）',-5,4,0.25,0),c('two','Second tone','2 つ目の音',0,1,1,0,[['Off','なし'],['On','あり']]),p('o2','Second tone (octaves from 1 kHz)','2 つ目の音（1 kHz からのオクターブ）',-5,4,0.25,2),c('ohc','Outer hair cells','外有毛細胞',0,1,1,0,[['Healthy','健康'],['Lost','失われた']])]),
L('he-hair-cell','3. A trapdoor on a spring','3. ばねのついた落とし戸',
 r"""Every hair cell carries a staircase of stiff bristles, the stereocilia, a few thousandths of a millimeter tall. From the top of each short bristle a thread runs up to the side of its taller neighbor. Lean the staircase toward its tall side and the threads tighten; lean it back and they go slack.

Try: Drag the gold point to push the bundle, then turn up the sound and watch the average current rise.

Each thread pulls on a channel in the tip below, like a cord on a trapdoor. When the door swings open, potassium rushes in, driven by some 150 millivolts, and the cell’s voltage follows. No chemistry stands in between, and that is why hearing can keep up with a sound thousands of times a second.

The door is so small that heat alone rattles it, so it is never simply open or shut; the pull only shifts the odds. That gives a smooth curve, steepest over a few tens of nanometers. Because about a quarter of the doors stand open at rest, a swing to one side opens more than the other side can close. The average current rises with the loudness, and the nerve can hear a tone too fast to follow.""",
 r"""どの有毛細胞も、不動毛という硬い毛の階段をもっています。高さは 1000 分の数ミリメートルです。低い毛の先からは、隣の高い毛の側面へ糸が張られています。階段を高い側へ傾けると糸が張り、反対側へ傾けるとゆるみます。

試す：金色の点をドラッグして束を押し、次に音を大きくして、平均の電流が増えるのを見てください。

それぞれの糸は、落とし戸のひものように、下の先端にあるチャネルを引きます。戸が開くと、約 150 ミリボルトに押されてカリウムが流れ込み、細胞の電圧がそれに従います。間に化学反応が入らないので、聴覚は 1 秒間に何千回もの音についていけます。

戸はとても小さく、熱だけでもがたがた動くので、単純に開いているか閉じているかではありません。引く力は確率を変えるだけです。そのため応答はなめらかな曲線になり、数十ナノメートルの範囲で最も急になります。静止時に約 4 分の 1 の戸が開いているので、一方への揺れで開く数は、反対側への揺れで閉じる数より多くなります。平均の電流は音の大きさとともに増え、神経は、追いつけないほど速い音も聞き取れます。""",
 [('Share of channels open','開いているチャネルの割合',r"p_o(X)=\frac{1}{1+e^{\,z(X_0-X)/k_BT}}"),
  ('Range from 10% to 90%','10% から 90% までの幅',r"\Lambda=\frac{4.4\,k_BT}{z}"),
  ('Current into the cell','細胞に入る電流',r"I=N\,p_o\,g\,\Delta V"),
  ('Force on the bundle','束にかかる力',r"F=KX-Nz\,(p_o-p_{\rm rest})"),
  ('Stiffness','硬さ',r"\frac{dF}{dX}=K-\frac{Nz^2}{k_BT}\,p_o(1-p_o)")],
 r'With a gating force of 0.2 pN, the channels go from 10% to 90% open over 94 nm, about half the thickness of one bristle. At rest a quarter are open. Pushed 40 nm toward the tall side, 68% are. A sound that swings the bundle by 40 nm each way about its resting place raises the mean from 25% to 31%. If all 60 channels opened, each passing 100 pS under 150 mV, the current would be 0.9 nA.',
 r'ゲートの力が 0.2 pN のとき、チャネルは 94 nm の間に 10% から 90% まで開きます。毛 1 本の太さの約半分です。静止時には 4 分の 1 が開いています。高い側へ 40 nm 押すと 68% になります。静止位置を中心に 40 nm ずつ揺らす音は、平均を 25% から 31% に上げます。60 個のチャネルがすべて開き、それぞれが 150 mV のもとで 100 pS を通すと、電流は 0.9 nA になります。',
 r'The curve is the simplest one, a channel with two states. The gating force, the 60 channels, the stiffness of 2 mN/m and the resting quarter are round values within or near reported ranges, and they vary along the cochlea; the channel’s 100 pS, the 150 mV and the 100 nm scale are from the source. Real channels also adapt within milliseconds, which is left out. The bundle has 33 bristles in a shallow V; a real one has 50 to 100, and the shape differs between inner and outer hair cells.',
 r'曲線は、2 つの状態をもつチャネルという最も単純なものです。ゲートの力、60 個のチャネル、2 mN/m の硬さ、静止時の 4 分の 1 は、報告されている範囲内か近くの切りのよい値で、蝸牛の場所によって変わります。チャネルの 100 pS、150 mV、100 nm という尺度は出典によります。実際のチャネルは数ミリ秒以内に順応しますが、これは省いています。束は浅い V 字に並ぶ 33 本の毛で描いていますが、実際は 50 から 100 本で、内有毛細胞と外有毛細胞で形が違います。',
 'Why would a cell whose channels were all closed at rest be worse at hearing faint sounds?','静止時にチャネルがすべて閉じている細胞は、小さな音を聞くのに不利です。なぜですか？',
 r'With the resting point far down the foot of the curve, a small swing would hardly change the share of open channels. With some open at rest, the bundle sits where the curve is steep, so the tiniest motion in either direction changes the current.',
 r'静止点が曲線のすそのずっと下にあると、小さな揺れでは開いている割合がほとんど変わりません。静止時にいくらか開いていれば、束は曲線の急なところにいるので、どちら向きのごくわずかな動きでも電流が変わります。',
 [p('x','Push on the bundle (nm)','束を押す量（nm）',-100,150,5,0),p('A','Swing caused by the sound (nm)','音による振れ（nm）',0,120,5,40),p('z',r'Gating force \(z\) (pN)',r'ゲートの力 \(z\)（pN）',0.1,0.5,0.02,0.2)])])
