# Addition by hand: the Wankel engine (exec'd by build.py). All three labs are 3D.
add_expansion('wankel-engines','The Wankel engine: a triangle turning in a pinched oval','ヴァンケルエンジン：くびれた楕円の中で回る三角形',r"""Most engines turn an up-and-down motion into a rotation. Felix Wankel wanted one in which nothing goes up and down. In his engine a rounded triangle turns inside a housing shaped like a pinched oval. Its three corners stay on the wall the whole time, and the three spaces between the triangle and the wall grow and shrink twice while the triangle turns once.

Those three spaces do what the cylinder of a piston engine does: draw in the mixture, compress it, burn it, push it out. There are no valves and no connecting rods. The corners of the triangle open and close holes in the wall, and an off-center disc on the shaft is the crank.

The first test engine of this kind ran in 1957 at NSU in Germany, and the layout with a fixed housing that was later built in cars, developed by Hanns Dieter Paschke, ran in 1958. Mazda built such engines for decades. The one shown here has the proportions of Mazda's 13B, with \(654\) cubic centimeters swept by each space of each rotor.

Everything about the engine follows from one curve. The first experiment takes the engine apart, the second draws the curve with a rolling gear and shows how its proportions limit the engine, and the third follows the pressure in the gas to the pull on the shaft.""",r"""ほとんどのエンジンは、往復運動を回転に変えています。フェリクス・ヴァンケルは、往復するもののないエンジンを作ろうとしました。彼のエンジンでは、丸みのある三角形が、くびれた楕円の形をしたハウジングの中で回ります。3 つの角はいつも壁に接していて、三角形と壁の間の 3 つの空間は、三角形が 1 回転する間に 2 回ずつ膨らんでは縮みます。

この 3 つの空間が、ピストンエンジンのシリンダーと同じ仕事をします。混合気を吸い込み、圧縮し、燃やし、押し出します。バルブもコネクティングロッドもありません。三角形の角が壁の穴を開閉し、軸についた中心のずれた円板がクランクの役目をします。

この種の最初の試験エンジンは 1957 年にドイツの NSU で動きました。のちに自動車に使われた、ハウジングを固定する形式はハンス・ディーター・パシュケが開発し、1958 年に動きました。マツダは何十年にもわたってこのエンジンを作りました。ここに示すのはマツダ 13B と同じ寸法のもので、ローター 1 個の各空間の排気量は \(654\) 立方センチメートルです。

このエンジンのすべては 1 本の曲線から決まります。1 番目の実験ではエンジンを開いて中を見ます。2 番目では転がる歯車で曲線を描き、その割合がエンジンをどう制約するかを調べます。3 番目ではガスの圧力から軸を回す力までをたどります。""",'engineering','Circles and angles, parametric curves; the four strokes of a piston engine; pressure and work','円と角度、媒介変数で表された曲線、ピストンエンジンの 4 行程、圧力と仕事','D. H. Nash · Rotary Engine Geometry, Mathematics Magazine 50 (1977)','https://www.academia.edu/47756017/Rotary_Engine_Geometry',[
L('wk-engine','1. Four strokes at three faces','1. 3 つの面で進む 4 つの行程',
 r"""Look at the rotor's three faces. Each one closes off its own space, and at any moment the three spaces are at different points of the cycle. While one draws in fresh mixture, the next is compressing and the third is burning or pushing out.

Try: Press Run it and follow one color round the housing, then switch to one chamber and watch it take \(1080^\circ\) of shaft for the whole cycle.

The shaft turns three times while the rotor turns once. That follows from the gears. The ring gear in the rotor has \(3\) teeth for every \(2\) on the fixed gear, and it rolls round the fixed gear without slipping. While the center of the rotor goes once round, the rotor itself falls back by two thirds of a turn and so advances by one third.

A face points up, down and sideways as the rotor turns, and its space is largest when it faces a long end of the housing and smallest when it faces a narrow side. With \(\theta\) the direction of the face, the volume goes like \(\cos2\theta\): two swellings per turn of the rotor, which is exactly what four strokes need.

Each face fires once per turn of the rotor, so there is one power stroke for every turn of the shaft. A single-cylinder four-stroke engine has one for every two turns. That is why a small Wankel engine gives so much power for its size.""",
 r"""ローターの 3 つの面を見てください。それぞれが自分の空間を区切っていて、どの瞬間にも 3 つの空間は別々の段階にあります。1 つが新しい混合気を吸い込む間に、次の空間は圧縮し、3 つ目は燃焼か排気をしています。

試す：「回す」を押して 1 つの色を目で追い、次に 1 室だけの表示に切り替えて、全行程に軸の \(1080^\circ\) がかかることを確かめてください。

ローターが 1 回転する間に、軸は 3 回転します。これは歯車から決まります。ローターの内歯車の歯数は固定歯車の \(3/2\) 倍で、固定歯車のまわりを滑らずに転がります。ローターの中心が 1 周する間に、ローター自身は 3 分の 2 回転だけ遅れるので、差し引き 3 分の 1 回転だけ進みます。

ローターが回ると面の向きが変わります。面がハウジングの長い方の端を向くとき空間は最も大きく、狭い側を向くとき最も小さくなります。面の向きを \(\theta\) とすると、体積は \(\cos2\theta\) に従って変わります。ローター 1 回転に 2 回の膨らみがあり、4 行程にちょうど必要な回数です。

どの面もローター 1 回転に 1 回点火するので、膨張行程は軸 1 回転に 1 回あります。単気筒の 4 ストロークエンジンでは 2 回転に 1 回です。小さなヴァンケルエンジンが大きさのわりに力を出すのはこのためです。""",
 [('Rotor and shaft','ローターと軸',r"\text{rotor angle}=\frac\alpha3"),
  ('Direction of face \\(k\\)','面 \\(k\\) の向き',r"\theta_k=\frac{\alpha+2\pi k+\pi}3"),
  ('Volume of its space','その空間の体積',r"V_k=V_{\min}+\frac{V_s}2\,(1+\cos2\theta_k)"),
  ('Swept volume','排気量',r"V_s=3\sqrt3\,e\,(R+a)\,b")],
 r"The 13B has \(e=15\) mm, \(R=103\) mm, seals with a tip radius \(a=2\) mm and a rotor \(b=80\) mm wide. So \(V_s=3\sqrt3\cdot15\cdot105\cdot80=654{,}700\) mm³ \(=654.7\) cm³. Two rotors make the \(1.3\) liters on the badge. In two turns of the shaft, though, the engine takes in four such volumes, \(2.6\) liters, as much as a \(2.6\) liter piston engine does.",
 r"13B では \(e=15\) mm、\(R=103\) mm、シール先端の半径 \(a=2\) mm、ローターの幅 \(b=80\) mm です。したがって \(V_s=3\sqrt3\cdot15\cdot105\cdot80=654{,}700\) mm³ \(=654.7\) cm³ です。ローター 2 個で、カタログにある \(1.3\) リットルになります。ただし軸が 2 回転する間にこの体積を 4 回吸い込むので、吸気量は \(2.6\) リットルで、\(2.6\) リットルのピストンエンジンと同じです。",
 r"The strokes are colored here as if each began and ended exactly at the largest or smallest volume. In a real engine the edges of the ports decide, and intake and exhaust overlap for a while. Many engines also take in the mixture through the side plates instead of the outer wall. The law for the volume is exact for sharp corners and good to about a tenth of a percent with rounded seals.",
 r"ここでは、各行程が最大・最小の体積でちょうど切り替わるように色を分けています。実際のエンジンでは吸排気口の縁の位置で決まり、吸気と排気がしばらく重なります。また、外側の壁ではなく側面の板から混合気を吸い込むエンジンも多くあります。体積の式は、角がとがっている場合は正確で、丸いシールの場合も誤差は約 0.1 パーセントです。",
 'The shaft turns 6000 times a minute. How many power strokes a minute does one rotor give?','軸が毎分 6000 回転しています。1 つのローターの膨張行程は毎分何回ですか？',
 r"\(6000\): one per turn of the shaft. The rotor itself turns only \(2000\) times a minute.",r"\(6000\) 回です。軸 1 回転に 1 回起こります。ローター自身は毎分 \(2000\) 回転しかしていません。",
 [p('al',r'Shaft angle \(\alpha\) (°)',r'軸の角度 \(\alpha\)（°）',0,1080,5,60),['show','Show','表示',0,2,1,0,[['all chambers','3 室すべて'],['one chamber','1 室だけ'],['the gears','歯車']]]]),
L('wk-trochoid','2. The curve and the triangle','2. 曲線と三角形',
 r"""Fix a gear of radius \(2e\) and let a ring of inner radius \(3e\) roll round it. Weld an arm of length \(R\) to the ring and put a pen on its end. The pen draws a closed curve with two gentle dents: an epitrochoid. That is the shape of the housing.

Try: Press Draw it, then make the throw \(e\) larger and watch the waist deepen, the seal lean further and the highest compression fall.

One pen would do, but three pens \(120^\circ\) apart all draw the same curve, one behind the other. So a triangle with corners at the pens can turn with all three corners on the wall. Its sides are then bulged out as far as they can go without touching: they are the shape that the curve itself sweeps clear, seen from the rotor.

Only the ratio \(K=R/e\) matters for the shape. A small \(K\) gives deep dents and a large swept volume for the size, but the seal at the corner then leans far from square, up to \(\arcsin(3/K)\), first to one side and then to the other. It must slide on the wall at that lean. A large \(K\) is easy on the seal and allows a high compression, but the engine becomes large for what it sweeps.

The engines that were built lie near \(K=7\). There the lean stays under \(26^\circ\), and the shape alone could compress about eighteenfold. A pocket cut into each face brings that down to the nine or ten that gasoline can bear.""",
 r"""半径 \(2e\) の歯車を固定し、内側の半径が \(3e\) の輪をそのまわりに転がします。輪に長さ \(R\) の腕をつけ、先にペンを置きます。ペンは、2 か所がゆるやかにくぼんだ閉じた曲線を描きます。エピトロコイドです。これがハウジングの形になります。

試す：「描く」を押し、次に偏心 \(e\) を大きくして、くびれが深くなり、シールの傾きが増え、最大の圧縮比が下がるようすを見てください。

ペンは 1 本でも足りますが、\(120^\circ\) ずつ離した 3 本のペンは、前後して同じ曲線を描きます。したがって、ペンの位置を角とする三角形は、3 つの角をすべて壁につけたまま回れます。辺は、壁に触れない範囲でできるだけ外へ膨らませてあります。ローターから見て、曲線自身が通り過ぎたあとに残る形です。

形を決めるのは比 \(K=R/e\) だけです。\(K\) が小さいと、くぼみが深く、大きさのわりに排気量が大きくなりますが、角のシールは壁に垂直な向きから最大 \(\arcsin(3/K)\) まで、左右交互に大きく傾きます。シールは傾いたまま壁の上を滑らなければなりません。\(K\) が大きいとシールは楽で圧縮比も高くできますが、排気量のわりにエンジンが大きくなります。

実際に作られたエンジンは \(K=7\) の近くにあります。傾きは \(26^\circ\) 以下に収まり、形だけなら約 18 倍まで圧縮できます。それぞれの面にくぼみをつけて、ガソリンに合う 9 から 10 まで下げています。""",
 [('Path of a corner','角の描く曲線',r"\begin{aligned}x&=e\cos\alpha+R\cos\tfrac\alpha3\\y&=e\sin\alpha+R\sin\tfrac\alpha3\end{aligned}"),
  ('Height and width inside','内側の高さと幅',r"2(R+e+a),\qquad 2(R-e+a)"),
  ('Greatest lean of a seal','シールの最大の傾き',r"\varphi_{\max}=\arcsin\frac{3e}R"),
  ('Point where the gears touch','歯車の接点',r"-2e\,(\cos\alpha,\ \sin\alpha)")],
 r"For \(e=15\) and \(R=103\), \(K=6.87\) and \(\varphi_{\max}=\arcsin(45/103)=25.9^\circ\). Inside, the housing is \(2(103+15+2)=240\) mm high and \(2(103-15+2)=180\) mm wide. Making the throw \(e=17\) would add \(13\%\) to the swept volume, but the seals would lean by \(29.7^\circ\) and the highest compression ratio would fall from \(17.9\) to \(15.8\).",
 r"\(e=15\)、\(R=103\) では \(K=6.87\)、\(\varphi_{\max}=\arcsin(45/103)=25.9^\circ\) です。ハウジングの内側は高さ \(2(103+15+2)=240\) mm、幅 \(2(103-15+2)=180\) mm です。偏心を \(e=17\) にすると排気量は \(13\%\) 増えますが、シールの傾きは \(29.7^\circ\) になり、最大の圧縮比は \(17.9\) から \(15.8\) に下がります。",
 r"The compression ratio in the graph is a limit of geometry for sharp corners and no clearance. The gears here only keep the rotor in step: the force of the gas goes through the disc on the shaft, not through the teeth. In the figure the pen stands for the center of the rounded tip of a seal, and the wall lies a tip radius \(a\) outside its path.",
 r"グラフの圧縮比は、角がとがっていてすき間がない場合の幾何学的な上限です。歯車はローターの向きを保つだけで、ガスの力は歯ではなく軸の円板を通して伝わります。図のペンはシールの丸い先端の中心を表し、壁はその道筋から先端の半径 \(a\) だけ外側にあります。",
 'What is the greatest lean of the seal when \\(K=6\\)?','\\(K=6\\) のとき、シールの最大の傾きはいくらですか？',
 r"\(\arcsin(3/6)=30^\circ\).",r"\(\arcsin(3/6)=30^\circ\) です。",
 [p('R',r'Arm of the rotor \(R\) (mm)',r'ローターの腕の長さ \(R\)（mm）',80,130,1,103),p('e',r'Throw of the shaft \(e\) (mm)',r'軸の偏心 \(e\)（mm）',5,17,.5,15),p('b',r'Width \(b\) (mm)',r'幅 \(b\)（mm）',40,100,1,80),p('a',r'Tip radius of the seal \(a\) (mm)',r'シール先端の半径 \(a\)（mm）',0,5,.5,2)]),
L('wk-cycle','3. Pressure, torque and lost heat','3. 圧力、トルク、逃げる熱',
 r"""Gas that is squeezed pushes back harder. While a space shrinks the shaft has to work on it; after ignition the pressure is several times higher at the same volume, and the gas gives back more than it took. The difference is the area of the loop in the diagram.

Try: Press Run it with one rotor, then with two and three, and watch how the torque curve smooths out.

In the ideal cycle no heat leaves the gas on the way. With a compression ratio \(r\), the part of the heat that becomes work is \(1-r^{-0.4}\), whatever the amount of fuel. At \(r=9\) that is \(58\%\).

How does pressure turn the shaft? The rotor sits on a disc whose center is off the axis by \(e\), and the push on a face, times that offset, is the torque. It is easier to count work: in a small turn \(d\alpha\) the gas does the work \(p\,dV\), so the torque is the sum of \((p-p_0)\,dV/d\alpha\) over the three spaces.

A real Wankel engine reaches far less than the ideal, and one reason is visible in the figure. At ignition the gas lies in a long, flat, curved space with about twice the wall area of a piston chamber of the same volume. The walls are cooled, heat flows into them, and the flame dies near them, which leaves fuel unburned. This is the price for an engine with so few moving parts.""",
 r"""押し縮められた気体は、より強く押し返します。空間が縮む間、軸は気体に仕事をしなければなりません。点火のあとは同じ体積でも圧力が数倍になり、気体は受け取った以上の仕事を返します。その差が、図の輪の面積です。

試す：まずローター 1 個で「回す」を押し、次に 2 個、3 個にして、トルクの曲線がなめらかになるようすを見てください。

理想的なサイクルでは、途中で熱が気体から逃げません。圧縮比を \(r\) とすると、熱のうち仕事になる割合は、燃料の量によらず \(1-r^{-0.4}\) です。\(r=9\) では \(58\%\) です。

圧力はどのように軸を回すのでしょうか。ローターは、中心が軸から \(e\) だけずれた円板にはまっていて、面を押す力にこのずれを掛けたものがトルクになります。仕事で数える方が簡単です。軸がわずかに \(d\alpha\) だけ回る間に気体は \(p\,dV\) の仕事をするので、トルクは 3 つの空間についての \((p-p_0)\,dV/d\alpha\) の和です。

実際のヴァンケルエンジンの効率は理想よりずっと低く、その理由の 1 つが図に見えています。点火のとき、気体は長く平たい曲がった空間にあり、壁の面積は同じ体積のピストン式の約 2 倍です。壁は冷やされているので熱が流れ込み、壁の近くでは炎が消えて燃料が燃え残ります。これが、動く部品がこれほど少ないエンジンの代償です。""",
 [('Ideal efficiency','理想的な効率',r"\eta=1-r^{\,1-\gamma},\qquad\gamma=1.4"),
  ('Compression and expansion','圧縮と膨張',r"p\,V^\gamma=\text{constant}"),
  ('Torque of one rotor','ローター 1 個のトルク',r"M=\sum_{k=1}^3(p_k-p_0)\,\frac{dV_k}{d\alpha}"),
  ('Rate of change of a volume','体積の変化率',r"\frac{dV_k}{d\alpha}=-\frac{V_s}3\sin2\theta_k"),
  ('Mean torque of \\(N\\) rotors','ローター \\(N\\) 個の平均トルク',r"\bar M=\frac{N\,W}{2\pi}")],
 r"Take \(r=9\) with the intake at \(1\) bar and \(300\) K. Compression gives \(9^{1.4}=21.7\) bar and \(300\cdot9^{0.4}=722\) K. If burning adds \(1800\) K at constant volume, the pressure rises to \(21.7\cdot2522/722=75.7\) bar. The loop has the area \(W=646\) J. One rotor does this once per turn of the shaft, so the mean torque is \(646/2\pi=103\) N·m.",
 r"\(r=9\)、吸気を \(1\) バール、\(300\) K とします。圧縮すると \(9^{1.4}=21.7\) バール、\(300\cdot9^{0.4}=722\) K になります。燃焼で体積一定のまま \(1800\) K 上がるとすると、圧力は \(21.7\cdot2522/722=75.7\) バールになります。輪の面積は \(W=646\) J です。1 個のローターは軸 1 回転に 1 回これを行うので、平均トルクは \(646/2\pi=103\) N·m です。",
 r"This is the ideal cycle: instant burning, no heat loss, no friction, no leaks past the seals. Measured engines reach roughly half of the ideal efficiency or less. The rise of \(1800\) K is a round number of the size found in gasoline engines. The comparison of wall areas uses a flat piston chamber with equal bore and stroke, and leaves out the pocket in the rotor.",
 r"これは理想的なサイクルです。燃焼は一瞬で、熱の損失も摩擦もシールからの漏れもありません。実測の効率は理想の半分程度か、それ以下です。\(1800\) K の温度上昇は、ガソリンエンジンで見られる大きさに合わせた切りのよい数です。壁面積の比較では、内径と行程が等しいピストンの平らな燃焼室を使い、ローターのくぼみは無視しています。",
 'Why do two rotors run more smoothly than one?','ローターが 2 個だと 1 個よりなめらかに回るのはなぜですか？',
 r"They are set half a turn apart, so one is in its power stroke while the other is compressing. The gaps in the torque of one are filled by the other.",
 r"半回転ずらして取りつけてあるので、一方が圧縮している間にもう一方が膨張行程にあり、トルクの谷を互いに埋め合うからです。",
 [p('r',r'Compression ratio \(r\)',r'圧縮比 \(r\)',7,11,.1,9),p('load','Throttle: intake pressure (bar)','スロットル：吸気圧（バール）',.3,1,.05,1),['N','Rotors','ローターの数',1,3,1,2,[['1','1 個'],['2','2 個'],['3','3 個']]],p('al',r'Shaft angle \(\alpha\) (°)',r'軸の角度 \(\alpha\)（°）',0,1080,5,150)])])
