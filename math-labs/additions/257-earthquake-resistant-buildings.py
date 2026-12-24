# Addition by hand: buildings that ride out earthquakes (exec'd by build.py). All three labs are 3D.
add_expansion('earthquake-resistant-buildings','Buildings that ride out earthquakes','地震に耐える建物：揺れを受け流す',r"""An earthquake does not push on a building. It moves the ground, and the building, which would rather stay where it is, is dragged along by its feet. The forces that crack walls and bend columns are the building’s own inertia.

So what matters is rhythm. Every frame has natural periods at which it likes to sway, from a few tenths of a second for a low house to several seconds for a skyscraper, and shaking that arrives near one of them is magnified many times.

Engineers answer in three ways. They give the frame enough stiffness and damping, spread evenly from floor to floor, to live with its own resonance. They cut it loose from the ground, so that its period moves far away from the shaking. Or they hang a second oscillator inside it, tuned to swing against it. These experiments put a steel model through all three on a shaking table and at the top of a tower.""",r"""地震は建物を押すのではありません。動くのは地面で、その場にとどまろうとする建物が、足元から引きずられるのです。壁にひびを入れ、柱を曲げる力は、建物自身の慣性力です。

ですから大切なのは、揺れの周期です。どの骨組にも、揺れやすい固有周期があります。低い家なら 0 コンマ数秒、超高層ビルなら数秒です。その近くの周期で届いた揺れは、何倍にも大きくなります。

技術者の答えは 3 通りあります。一つ目は、骨組に十分な剛性と減衰を、どの階にも均等に与えて、共振に耐えさせることです。二つ目は、建物を地面から切り離し、その周期を地震動の周期から大きく遠ざけることです。三つ目は、建物と逆向きに振れるように調整したもう 1 つの振り子を、中に吊ることです。ここでの実験では、振動台の上の鋼の模型と、塔の頂部で、この 3 つをすべて試します。""",'engineering','Vibration and resonance, springs in series, matrices and eigenvectors','振動と共振、直列のばね、行列と固有ベクトル','J. J. Connor · Motion-Based Design (MIT OpenCourseWare 1.561)','https://ocw.mit.edu/courses/1-561-motion-based-design-fall-2003/',[
L('eb-shake','1. Put a tower on a shaking table','1. 塔を振動台に載せる',
 r"""A building is a stack of heavy floors on springy columns. When the ground moves sideways the floors lag, the columns bend, and the bending pulls the floors after the ground. Shake such a stack slowly and it rides along; shake it at just the right rate and it whips.

Try: Drag the gold point along the curve and stop on each peak. Then switch to the earthquake, and weaken the ground story.

A frame with five floors has five of these right rates, each with its own shape. In the first mode all floors swing together. In the second the top leans one way while the middle leans the other, and each higher mode adds one more place that stays still. Any motion at all is a mixture of these five shapes, and each one behaves as a single mass on a single spring.

The mixture is not even. A moving base pushes every floor the same way, so it drives the first mode hardest: that mode alone carries 88 percent of the mass of this frame. Damping, the small loss of energy in every cycle, decides how high the peaks can grow.

A story that is much softer than the rest is dangerous. The drift gathers there, and a real column can bend only so far.""",
 r"""建物は、弾力のある柱の上に重い床を積み重ねたものです。地面が横に動くと、床は遅れ、柱が曲がり、その曲がりが床を地面の方へ引っ張ります。ゆっくり揺らせば全体が一緒に動きますが、ちょうどよい速さで揺らすと、むちのように大きく振れます。

試す：曲線に沿って金色の点をドラッグし、それぞれの山で止めてください。次に地震動に切り替え、1 階を弱くしてみてください。

5 階建ての骨組には、この「ちょうどよい速さ」が 5 つあり、それぞれに固有の形があります。1 次モードでは、すべての階が同じ向きに揺れます。2 次モードでは、上部と中ほどが逆向きに傾き、次数が 1 つ上がるごとに、動かない場所が 1 つ増えます。どんな揺れもこの 5 つの形の重ね合わせで、それぞれの形は、1 つのばねに付いた 1 つのおもりのように振る舞います。

混ざり方は均等ではありません。動く台はすべての床を同じ向きに押すので、1 次モードを最も強く揺らします。この骨組では、質量の 88 % を 1 次モードだけで受けもっています。山がどこまで高くなるかを決めるのは、1 周期ごとに少しずつエネルギーが失われる減衰です。

ほかの階よりずっと柔らかい階は危険です。変形がそこに集中しますが、実際の柱が曲がれる量には限りがあるからです。""",
 [('Stiffness of a story','1 つの層の剛性',r"k=4\cdot\frac{12EI}{h^3}=\frac{4Ebt^3}{h^3}"),
  ('Motion of the floors','床の運動',r"\begin{aligned}&\mathbf M\ddot{\mathbf u}+\mathbf C\dot{\mathbf u}+\mathbf K\mathbf u\\&\quad{}=-\mathbf M\mathbf 1\,\ddot u_g\end{aligned}"),
  ('Natural modes','固有モード',r"\mathbf K\boldsymbol\phi_n=\omega_n^2\mathbf M\boldsymbol\phi_n"),
  ('Equal stories, \\(N\\) floors','各層が等しい \\(N\\) 階',r"\omega_n=2\sqrt{\frac km}\,\sin\frac{(2n-1)\pi}{2(2N+1)}"),
  ('Share of each mode','各モードの割合',r"\Gamma_n=\frac{\boldsymbol\phi_n^{\mathsf T}\mathbf M\mathbf 1}{\boldsymbol\phi_n^{\mathsf T}\mathbf M\boldsymbol\phi_n}")],
 r'Each story stands on four steel strips 40 mm wide, 1.3 mm thick and 250 mm long, so \(k=4\times2\times10^{11}\times0.04\times0.0013^3/0.25^3=4.50\) kN/m. With 2.0 kg on each floor the natural frequencies are 2.15, 6.27, 9.89, 12.70 and 14.49 Hz. A table moving \(\pm4\) mm at 2.15 Hz with 2% damping makes the roof sway \(\pm125\) mm, 31 times as far, and bends the first story by 35.6 mm. In the earthquake, with a peak of \(0.3g\), the roof moves 76 mm. Cut the first story to 40% of its stiffness and its drift grows from 21 to 60 mm while the stories above change little.',
 r'各層は、幅 40 mm、厚さ 1.3 mm、長さ 250 mm の 4 枚の鋼の板ばねで立っているので、\(k=4\times2\times10^{11}\times0.04\times0.0013^3/0.25^3=4.50\) kN/m です。各階が 2.0 kg のとき、固有振動数は 2.15、6.27、9.89、12.70、14.49 Hz です。減衰 2 % で台を 2.15 Hz で \(\pm4\) mm 動かすと、屋上は 31 倍の \(\pm125\) mm 揺れ、1 階は 35.6 mm 変形します。最大 \(0.3g\) の地震動では、屋上は 76 mm 動きます。1 階の剛性を 40 % に下げると、その層間変形は 21 mm から 60 mm に増えますが、上の階はあまり変わりません。',
 r'The floors are taken as rigid and the strips as perfectly elastic, with the same damping ratio in every mode. The weight of the floors, which pushes a leaning strip further over, is left out: it would lower the first frequency here by about 4%. The earthquake is a synthetic record with the frequency content of firm ground, not a recording. A real frame is meant to yield in a strong earthquake, and that changes its stiffness and damping as it moves.',
 r'床は剛体、板ばねは完全な弾性体とし、どのモードにも同じ減衰比を使っています。傾いた板ばねをさらに倒そうとする床の重さの影響は省いています。それを入れると、ここでの 1 次の固有振動数は約 4 % 下がります。地震動は、硬い地盤の振動数の特徴をもつ合成波で、実際の記録ではありません。実際の骨組は、強い地震では降伏するように設計され、動くにつれて剛性も減衰も変わります。',
 'Why is a building with an open ground floor in particular danger?','1 階が開け放たれた建物が特に危険なのはなぜですか？',
 r'The stories act as springs in series and carry nearly the same shear force near the bottom, so the softest one stretches the most. If the ground story is much softer than the others it takes most of the drift, and its columns reach their limit while the stories above are hardly bent.',
 r'各層は直列につながったばねのようにはたらき、下の方の層にはほぼ同じ大きさのせん断力がかかるので、最も柔らかい層が最も大きく変形します。1 階がほかの階よりずっと柔らかいと、変形の大部分を 1 階が受けもち、上の階がほとんど曲がらないうちに 1 階の柱が限界に達します。',
 [c('drive','How it is shaken','揺らし方',0,2,1,0,[['Steady shaking','一定の振動'],['Earthquake','地震動'],['Pull and let go','引いて離す']]),p('f',r'Table frequency \(f\) (Hz)',r'振動台の振動数 \(f\)（Hz）',0.5,16,0.05,2.15),p('zeta',r'Damping ratio \(\zeta\) (%)',r'減衰比 \(\zeta\)（%）',2,15,0.5,2),p('soft','Stiffness of the first story (%)','1 階の剛性（%）',30,100,5,100)]),
L('eb-isolation','2. Cut the building loose','2. 建物を地面から切り離す',
 r"""If the trouble is that the building shares a period with the earthquake, change the period. Stand the whole building on something that lets the ground slide about underneath.

Try: Compare the two roofs, then look closely at one bearing. Drag the friction and the radius, and raise the strength of the shaking until the slider strikes the rim.

A shallow steel dish does it. The building rests on hinged sliders, and each slider can move across a dish with little friction. Moving to any side means climbing, so gravity pulls the building back like a pendulum whose string is the radius of the dish. The weight cancels out of the period: a heavy tower and a light one glide in the same time.

With a period of two seconds or more, the slab hardly answers the quick jerks of the ground. The floors above it move almost as one block, the columns barely bend, and friction turns the energy of the sliding into heat. Pads of rubber and thin steel plates, stacked in layers, do the same job in many buildings by shearing instead of sliding.

The price is distance. The ground still moves, so the building has to be free to slide relative to it, and pipes, stairs and the gap around it must allow for that.""",
 r"""建物の周期が地震動の周期と重なることが問題なら、周期を変えればよいのです。地面が下で滑って動けるようなものの上に、建物全体を載せます。

試す：2 つの屋上を比べてから、支承を 1 つ近くで見てください。摩擦と半径をドラッグし、スライダーが縁に当たるまで揺れを強くしてみてください。

浅い鋼の皿で、それができます。建物は首の振れるスライダーに載り、スライダーは小さな摩擦で皿の上を動けます。どちらへ動いても登ることになるので、重力が建物を引き戻します。皿の半径を糸の長さとする振り子と同じです。周期の式では重さが打ち消し合うので、重い塔も軽い塔も同じ時間で滑ります。

周期が 2 秒以上になると、床板は地面の急な動きにほとんど反応しません。上の階はほぼ一体となって動き、柱はほとんど曲がらず、滑りのエネルギーは摩擦で熱に変わります。多くの建物では、ゴムと薄い鋼板を何層も重ねた積層ゴムが、滑る代わりにせん断変形して同じ役目を果たしています。

その代償は距離です。地面は動き続けるので、建物は地面に対して自由に滑れなければならず、配管、階段、周囲のすき間もそれに合わせる必要があります。""",
 [('Pull of a dish','皿が引き戻す力',r"F=\frac WR\,u+\mu W\,\operatorname{sgn}\dot u"),
  ('Sliding period','滑りの周期',r"T=2\pi\sqrt{\frac{W/g}{W/R}}=2\pi\sqrt{\frac Rg}"),
  ('Climb of the slab','床板の持ち上がり',r"z\approx\frac{u^2}{2R}"),
  ('Heat from one full cycle','1 周期で生じる熱',r"E=4\mu W\,u_{\max}"),
  ('Layered rubber instead','積層ゴムの場合',r"T=2\pi\sqrt{\frac{W\,t_r}{g\,G\!A}}")],
 r'With \(R=1\) m the period is \(2\pi\sqrt{1/9.81}=2.01\) s, against 0.47 s for the bolted tower. In shaking with a peak of \(0.3g\) and friction 0.03, the bolted roof reaches \(1.53g\) and the sliding one \(0.31g\), and the largest story drift falls from 20.9 to 3.0 mm. The slab slides as far as 74 mm and climbs \(74^2/2000=2.7\) mm. At \(0.5g\) it runs out of its 100 mm of travel, and the blow against the rim sends \(2.9g\) to the roof, worse than no isolation at all.',
 r'\(R=1\) m のとき、周期は \(2\pi\sqrt{1/9.81}=2.01\) s です。固定した塔の周期は 0.47 s です。最大 \(0.3g\) の揺れで摩擦係数が 0.03 のとき、固定した塔の屋上は \(1.53g\)、滑る塔の屋上は \(0.31g\) に達し、最大の層間変形は 20.9 mm から 3.0 mm に下がります。床板は最大 74 mm 滑り、\(74^2/2000=2.7\) mm 持ち上がります。\(0.5g\) では 100 mm の可動範囲を使い切り、縁に当たった衝撃で屋上の加速度は \(2.9g\) になります。これは、免震をしない場合よりも悪い結果です。',
 r'Friction is taken as constant at any speed and pressure, and the dish as rigid; in real bearings friction grows somewhat with speed and falls with pressure. \(R\) is the effective radius: the drawn dish is 28 mm larger, because the hinge sits above the sliding surface. The rim is modeled as a stiff, slightly damped stop, so the size of the blow is only indicative. The shaking is horizontal and in one direction, and it is a synthetic record.',
 r'摩擦係数は速さや圧力によらず一定、皿は剛体としています。実際の支承では、摩擦係数は速さとともにいくらか増え、圧力とともに下がります。\(R\) は有効な半径です。首振りの中心が滑り面より上にあるので、図の皿の半径はそれより 28 mm 大きくなっています。縁は、わずかに減衰のある硬い止めとして扱っているので、衝撃の大きさは目安です。揺れは水平の一方向だけで、合成した地震動です。',
 'Why does the sliding period not depend on the weight of the building?','滑りの周期が建物の重さによらないのはなぜですか？',
 r'The dish pushes back with a force \(Wu/R\), in proportion to the weight, and the mass to be moved is \(W/g\), also in proportion to the weight. The ratio of stiffness to mass is \(g/R\) for every building, exactly as for a pendulum of length \(R\).',
 r'皿が押し戻す力は \(Wu/R\) で重さに比例し、動かす質量は \(W/g\) でやはり重さに比例します。剛性と質量の比は、どの建物でも \(g/R\) となり、長さ \(R\) の振り子とまったく同じです。',
 [p('R',r'Radius of the dish \(R\) (m)',r'皿の半径 \(R\)（m）',0.5,3,0.05,1),p('mu',r'Friction \(\mu\)',r'摩擦係数 \(\mu\)',0.01,0.15,0.005,0.03),p('pga',r'Peak ground acceleration (\(g\))',r'地面の最大加速度（\(g\)）',0.1,0.5,0.05,0.3),c('view','View','見る場所',0,1,1,0,[['Both towers','2 つの塔'],['One bearing','支承を 1 つ']])]),
L('eb-tuned-mass','3. A pendulum the size of a house','3. 家ほどもある振り子',
 r"""A very tall tower cannot be put on sliders, and its worst enemy is often the wind, which can push in time with its slow sway of six or seven seconds. The answer in several of them is a great weight hung near the top, free to swing.

Try: Drag the wind’s period across the curve. Then slide the tuning frame up and down the cables, and set the damping to zero.

If the weight has the same period as the tower, the sway of the floor it hangs from sets it swinging. At resonance it lags a quarter of a cycle behind, so its pull on the building is always against the building’s velocity. That is exactly what a damper does.

The two together are a new system with two natural periods, one on either side of the old one. With no friction the new peaks are as sharp as the one they replaced. Oil dampers under the ball round them off, and there is a best amount: too little leaves the peaks, too much locks the ball to the tower and brings the old peak back. Every setting passes through the same two points on the curve, and the best one makes both of them the tops of the hills.

The ball shown here has the size and mass of one that hangs in a 508 m tower in Taipei.""",
 r"""超高層の塔は、滑る皿に載せるわけにはいきません。しかも最大の敵はしばしば風です。6 秒から 7 秒のゆっくりした揺れに、風の力が合ってしまうことがあるのです。そのいくつかで使われている答えが、頂部の近くに吊られた、自由に振れる巨大なおもりです。

試す：風の周期を曲線に沿ってドラッグしてください。次に、調整枠をケーブルに沿って上下に動かし、減衰を 0 にしてみてください。

おもりの周期が塔と同じなら、吊っている床の揺れがおもりを振らせます。共振のとき、おもりは 4 分の 1 周期遅れて振れるので、建物を引く力はいつも建物の速度と逆向きになります。これは、減衰装置のはたらきそのものです。

2 つを合わせたものは、もとの周期の両側に 2 つの固有周期をもつ新しい系です。摩擦がなければ、新しい山は、もとの山と同じくらい鋭くなります。球の下のオイルダンパーがその山を丸くしますが、減衰には最良の量があります。少なすぎると山が残り、多すぎると球が塔に固定されたのと同じになって、もとの山が戻ります。どんな減衰でも曲線は同じ 2 点を通り、最良の設定では、その 2 点が 2 つの山の頂上になります。

ここに示した球は、台北にある高さ 508 m の塔に吊られているものと、大きさと質量が同じです。""",
 [('Two masses','2 つの質量',r"\begin{aligned}\ddot x&+2\zeta_s\omega_s\dot x+\omega_s^2x\\&=\mu(2\zeta_d\omega_d\dot y+\omega_d^2y)+\frac{F}{M}\end{aligned}"),
  ('The ball, relative to the tower','塔に対する球の動き',r"\ddot y+2\zeta_d\omega_d\dot y+\omega_d^2y=-\ddot x"),
  ('Period of the ball','球の周期',r"T_d=2\pi\sqrt{\frac{\ell}{g}}"),
  ('Best tuning','最良の調整',r"\frac{\omega_d}{\omega_s}=\frac1{1+\mu}"),
  ('Best damping','最良の減衰',r"\zeta_d=\sqrt{\frac{3\mu}{8(1+\mu)}}"),
  ('Height of the peaks','山の高さ',r"\frac{x_{\max}}{x_{\rm st}}=\sqrt{1+\frac2\mu}\quad(\zeta_s=0)")],
 r'The tower sways with a period of 6.8 s, and the ball has 1% of the mass that moves with it. The best tuning is \(\omega_d/\omega_s=1/1.01\), a cable of \(\ell=g(6.8\times1.01)^2/4\pi^2=11.72\) m, with damping \(\sqrt{0.03/(8\times1.01)}=6.1\%\). At resonance the top then sways 5.9 cm instead of 30 cm while the ball swings 49 cm each way, and the worst that any period of wind can do is 7.0 cm. With the damping at zero the sway at 6.8 s drops to 1.1 cm, but elsewhere it climbs to 32 cm. Shorten the cable to 9 m and the worst peak is back at 19.8 cm.',
 r'塔は周期 6.8 s で揺れ、球の質量は、塔とともに動く質量の 1 % です。最良の調整は \(\omega_d/\omega_s=1/1.01\)、つまりケーブルの長さ \(\ell=g(6.8\times1.01)^2/4\pi^2=11.72\) m で、減衰は \(\sqrt{0.03/(8\times1.01)}=6.1\,\%\) です。このとき、共振での頂部の揺れは 30 cm から 5.9 cm に減り、球は左右に 49 cm ずつ振れます。どんな周期の風でも、最悪で 7.0 cm です。減衰を 0 にすると 6.8 s での揺れは 1.1 cm まで下がりますが、別の周期では 32 cm まで大きくなります。ケーブルを 9 m に縮めると、最悪の山は 19.8 cm に戻ります。',
 r'The ball’s mass and diameter, the period of 6.8 s and the ratio near 1% are published figures for the tower in Taipei. The number of cables and dampers, the frame, the rooms and the wind force are simplified. The tower is represented by its first mode only, with 1% damping of its own; the force is a steady sine wave, while real wind is irregular. Every cable has the same length and hangs straight, so the ball moves along an arc without turning, and \(\ell\) is the free length of cable below the frame.',
 r'球の質量と直径、6.8 s の周期、約 1 % という質量比は、台北の塔について公表されている値です。ケーブルとダンパーの数、枠、部屋、風の力は簡略化しています。塔は 1 次モードだけで表し、塔自身の減衰は 1 % としています。力は一定の正弦波ですが、実際の風は不規則です。ケーブルはどれも同じ長さでまっすぐ吊られているので、球は回転せずに円弧に沿って動きます。\(\ell\) は、枠より下の自由なケーブルの長さです。',
 'Why is a ball with no damping at all a poor choice?','減衰がまったくない球がよくないのはなぜですか？',
 r'Without damping the ball cancels the sway only at its own exact period. The tower and ball together have two new natural periods close by, and there the sway grows as large as before. Damping gives up perfect cancellation at one period in exchange for modest sway at all of them.',
 r'減衰がないと、球が揺れを打ち消すのは、自分の周期ちょうどのときだけです。塔と球を合わせた系には、すぐ近くに新しい固有周期が 2 つでき、そこでは揺れが以前と同じくらい大きくなります。減衰を加えると、1 つの周期での完全な打ち消しをあきらめる代わりに、どの周期でも揺れがほどほどに収まります。',
 [p('Tf','Period of the gusts (s)','風の周期（s）',5.4,8.6,0.02,6.8),p('len',r'Free length of cable \(\ell\) (m)',r'ケーブルの自由な長さ \(\ell\)（m）',9,15,0.05,11.7),p('zd',r'Damping of the ball \(\zeta_d\) (%)',r'球の減衰比 \(\zeta_d\)（%）',0,25,0.5,6),p('mu',r'Mass ratio \(\mu\) (%)',r'質量比 \(\mu\)（%）',0.25,4,0.25,1)])])
