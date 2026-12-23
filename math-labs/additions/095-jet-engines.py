# Addition by hand: jet engines (exec'd by build.py). Lab 1 is 3D.
add_expansion('jet-engines','Jet engines: the turbofan under the wing','ジェットエンジン：翼の下のターボファン',r"""The engine hanging under an airliner’s wing does one thing: it takes in air at the front and throws it out of the back faster, and the reaction pushes the aircraft forward. Everything inside serves that.

A compressor squeezes air to thirty or forty times the outside pressure, fuel burns in it at a temperature that would melt the metal around it, and the hot gas expands through turbines that take out just enough work to drive the compressor and, on the same shaft as the last of them, the big fan at the front.

The fan is where most of the thrust comes from: it is cheaper in fuel to push a great deal of air gently than a little air violently. These experiments cut the engine open and run it, follow the gas round the Brayton cycle that governs its efficiency, and look at one row of blades to see why a compressor needs so many stages.""",r"""旅客機の翼の下にぶら下がっているエンジンがしていることは一つです。前から空気を取り入れ、より速く後ろへ押し出し、その反作用で機体を前へ押します。内部のすべては、そのためにあります。

圧縮機は空気を外気の 30 倍から 40 倍の圧力まで押し縮め、その中で燃料が、周りの金属が溶けるほどの温度で燃え、高温のガスはタービンを通って膨張します。タービンは、圧縮機と、最後のタービンと同じ軸にある前方の大きなファンを駆動するのにちょうど必要なだけの仕事を取り出します。

推力の大部分はファンから生まれます。少量の空気を激しく押すより、大量の空気を穏やかに押す方が、燃料が少なくてすむからです。ここでの実験では、エンジンを切り開いて運転し、効率を支配するブレイトンサイクルに沿ってガスを追い、1 列の翼を見て、圧縮機にこれほど多くの段が必要な理由を確かめます。""",'engineering','The first law of thermodynamics, ideal gases, momentum and thrust, vectors','熱力学第一法則、理想気体、運動量と推力、ベクトル','Z. S. Spakovszky, E. M. Greitzer and I. A. Waitz · Thermodynamics and Propulsion (MIT course 16.Unified lecture notes)','https://web.mit.edu/16.unified/www/FALL/thermodynamics/notes/notes.html',[
L('turbofan-cutaway','1. Inside a turbofan','1. ターボファンの内部',
 r"""A modern airliner engine is two machines on two concentric shafts. The outer, high-pressure spool is a gas generator: a multi-stage compressor, an annular combustor and a turbine that drives the compressor.

Try: Move the turbine inlet temperature, which is what the throttle really sets, and watch pressures, temperatures, spool speeds and jet speeds follow.

The gas leaving it still has pressure to spare, and a second, low-pressure turbine turns that into shaft work for the fan at the front. Roughly five parts in six of the air the fan takes in never enter the core: they go through the bypass duct and leave as a broad, cool, fairly slow jet. Thrust is the rate at which momentum is added to the air, \(\dot m(V_{\rm jet}-V_0)\) for each stream.""",
 r"""現代の旅客機用エンジンは、2 本の同軸の軸に載った 2 つの機械です。外側の高圧軸はガス発生機で、多段の圧縮機、環状の燃焼器、そして圧縮機を駆動するタービンからなります。

試す：スロットルが実際に決めているタービン入口温度を動かし、圧力、温度、軸の回転数、ジェットの速さがそれに従う様子を見てください。

そこを出るガスにはまだ圧力の余裕があり、2 つ目の低圧タービンが、それを前方のファンのための軸仕事に変えます。ファンが取り入れる空気のおよそ 6 分の 5 はコアに入りません。バイパスダクトを通り、太く、冷たく、比較的遅いジェットとして出ていきます。推力は空気に運動量を与える割合で、それぞれの流れについて \(\dot m(V_{\rm jet}-V_0)\) です。""",
 [('Thrust','推力',r"\begin{aligned}F={}&\dot m_{\rm core}\bigl[(1+f)V_9-V_0\bigr]\\&{}+\dot m_{\rm bypass}(V_{19}-V_0)\end{aligned}"),
  ('Bypass ratio','バイパス比',r"\alpha=\frac{\dot m_{\rm bypass}}{\dot m_{\rm core}}"),
  ('Heating by the compressor','圧縮機での温度上昇',r"\frac{T_{t3}}{T_{t2}}=\pi_c^{(\gamma-1)/(\gamma e_c)}"),
  ('Overall efficiency','全体の効率',r"\eta_o=\frac{FV_0}{\dot m_fh_{PR}}=\eta_{th}\,\eta_p")],
 r'On the ground with \(T_{t4}=1500\) K this engine passes 344 kg of air a second with fan and overall pressure ratios 1.60 and 28.0. The bypass jet leaves at 282 m/s and the core jet at 477 m/s, giving 107.9 kN of thrust on 1.17 kg/s of fuel, 10.8 mg per newton second, with the fan turning at 4841 rpm and the core at 14040 rpm. At cruise (Mach 0.8, 10.7 km) with \(T_{t4}=1400\) K the thrust is 24.1 kN, the overall pressure ratio 33.5 and the fuel use 18.7 mg per newton second: thermal efficiency 0.442, propulsive 0.670, overall 0.296.',
 r'地上で \(T_{t4}=1500\) K のとき、このエンジンは毎秒 344 kg の空気を流し、ファン圧力比は 1.60、全体圧力比は 28.0 です。バイパスのジェットは 282 m/s、コアのジェットは 477 m/s で出て、毎秒 1.17 kg の燃料で 107.9 kN の推力を出します。これは 1 ニュートン秒あたり 10.8 mg で、ファンは 4841 rpm、コアは 14040 rpm で回ります。巡航（マッハ 0.8、高度 10.7 km）で \(T_{t4}=1400\) K のとき、推力は 24.1 kN、全体圧力比は 33.5、燃料消費は 1 ニュートン秒あたり 18.7 mg で、熱効率は 0.442、推進効率は 0.670、全体効率は 0.296 です。',
 r'The engine is a generic design with the proportions of a single-aisle airliner engine (bypass ratio 5.5, a fan about 1.6 m across), not a particular product; blade counts are reduced and the spools are slowed several hundred times for viewing, in the true ratio of their speeds. The cycle uses constant gas properties on each side of the burner, polytropic efficiencies of 0.90, nozzles that expand fully to ambient pressure, a constant bypass ratio, and the rule that every compressor’s temperature rise is proportional to \(T_{t4}\), which holds while the turbines and nozzle are choked. Real low-pressure spools slow down more than this at low power.',
 r'エンジンは、単通路の旅客機用エンジンの比率（バイパス比 5.5、ファンの直径約 1.6 m）をもつ一般的な設計で、特定の製品ではありません。翼の枚数は減らしてあり、軸は見やすいように数百分の 1 の速さにしていますが、2 つの軸の速さの比は実際のとおりです。サイクルの計算では、燃焼器の前後それぞれで一定のガスの性質、0.90 のポリトロープ効率、大気圧まで完全に膨張するノズル、一定のバイパス比を使い、各圧縮機の温度上昇が \(T_{t4}\) に比例するという規則を使っています。この規則は、タービンとノズルがチョークしている間に成り立ちます。実際の低圧軸は、低出力ではこれより大きく減速します。',
 'Why does a turbofan get most of its thrust from air that never goes through the combustor?','ターボファンが、燃焼器を通らない空気から推力の大部分を得ているのはなぜですか？',
 r'Thrust is mass flow times the speed added, but the kinetic energy left behind in the jet goes as the square of that speed. For the same thrust, moving more air more slowly wastes less energy, so the engine uses part of the core’s power to drive a fan that moves a large mass of air gently.',
 r'推力は質量流量に、加えた速さを掛けたものですが、ジェットに残る運動エネルギーはその速さの 2 乗に比例します。同じ推力なら、より多くの空気をよりゆっくり動かす方が無駄になるエネルギーが少ないので、エンジンはコアの出力の一部を使ってファンを回し、大量の空気を穏やかに動かします。',
 [p('T4',r'Turbine inlet temperature \(T_{t4}\) (K)',r'タービン入口温度 \(T_{t4}\)（K）',1200,1600,10,1500),c('flight','Flight condition','飛行条件',0,1,1,0,[['On the ground','地上'],['Cruise, Mach 0.8 at 10.7 km','巡航、マッハ 0.8、10.7 km']])]),
L('brayton-cycle','2. The Brayton cycle','2. ブレイトンサイクル',
 r"""Strip the engine down to what happens to the gas and four steps remain: compress it, heat it at constant pressure, let it expand, and let the exhaust carry the leftover heat away.

Try: Raise the pressure ratio with perfect components, then lower their efficiency and watch the net work shrink.

On a temperature-entropy diagram the heat added is the area under the upper curve, the heat rejected the area under the lower one, and the net work the area enclosed. With perfect components the efficiency depends only on the pressure ratio, because the compression sets the temperature at which heat is added.

Real compressors and turbines create entropy, the two steep sides lean outward, and the net work, which is the small difference of two large numbers, shrinks fast.""",
 r"""エンジンを、ガスに起こることだけに絞ると、4 つの段階が残ります。圧縮し、一定の圧力で加熱し、膨張させ、残った熱を排気に運び去らせます。

試す：完全な要素のまま圧力比を上げてください。次に要素の効率を下げて、正味の仕事が小さくなるのを見てください。

温度とエントロピーの線図では、加えた熱は上の曲線の下の面積、捨てた熱は下の曲線の下の面積、正味の仕事は囲まれた面積です。完全な要素では、効率は圧力比だけで決まります。圧縮が、熱を加える温度を決めるからです。

実際の圧縮機とタービンはエントロピーを生み、急な 2 本の辺は外へ傾きます。そして正味の仕事は 2 つの大きな数の小さな差なので、急速に小さくなります。""",
 [('Ideal efficiency','理想の効率',r"\eta_{\rm ideal}=1-r^{-(\gamma-1)/\gamma}"),
  ('After the compressor','圧縮機の出口',r"T_2=T_1+\frac{T_1\bigl(r^{(\gamma-1)/\gamma}-1\bigr)}{\eta_c}"),
  ('After the turbine','タービンの出口',r"T_4=T_3-\eta_tT_3\bigl(1-r^{-(\gamma-1)/\gamma}\bigr)"),
  ('Net work','正味の仕事',r"w_{\rm net}=c_p\bigl[(T_3-T_4)-(T_2-T_1)\bigr]"),
  ('Pressure ratio for most work','仕事が最大になる圧力比',r"r_{w,\max}=\Bigl(\eta_c\eta_t\frac{T_3}{T_1}\Bigr)^{\gamma/2(\gamma-1)}")],
 r'From 288 K at pressure ratio 30 with a turbine inlet temperature of 1600 K and component efficiency 0.90, the compressor delivers air at 814 K and the turbine exhausts at 705 K. The turbine produces 899 kJ/kg and the compressor takes 528 of them, a back-work ratio of 0.588, leaving 371 kJ/kg at a thermal efficiency of 0.470. The ideal cycle would reach 0.622. The net work is greatest at pressure ratio 13.9, where it is 404 kJ/kg.',
 r'288 K から圧力比 30、タービン入口温度 1600 K、要素の効率 0.90 のとき、圧縮機は 814 K の空気を送り出し、タービンは 705 K で排気します。タービンは 899 kJ/kg を生み、そのうち 528 kJ/kg を圧縮機が使うので、逆仕事比は 0.588 で、残りは 371 kJ/kg、熱効率は 0.470 です。理想サイクルなら 0.622 に達します。正味の仕事は圧力比 13.9 で最大となり、404 kJ/kg です。',
 r'The working gas is treated as air with constant \(\gamma=1.4\) and \(c_p=1004.5\) J/kg K, heated from outside rather than by burning fuel in it, and pressure losses in the burner are left out. The same isentropic efficiency is used for the compressor and the turbine. In a jet engine the net work appears as kinetic energy of the jets instead of shaft work.',
 r'作動ガスは、\(\gamma=1.4\)、\(c_p=1004.5\) J/kg K が一定の空気として扱い、内部で燃料を燃やすのではなく外から加熱するものとし、燃焼器での圧力損失は省いています。圧縮機とタービンには同じ断熱効率を使っています。ジェットエンジンでは、正味の仕事は軸仕事ではなく、ジェットの運動エネルギーとして現れます。',
 'Why does raising the pressure ratio raise the ideal efficiency?','圧力比を上げると理想効率が上がるのはなぜですか？',
 r'Compression heats the air, so a higher pressure ratio means heat is added at a higher average temperature while it is still rejected along the same low-pressure line. The ratio of rejected to added heat is \(T_1/T_2\), which falls as \(T_2\) rises.',
 r'圧縮すると空気は熱くなるので、圧力比が高いほど、熱はより高い平均温度で加えられ、一方で捨てる熱は同じ低圧の線に沿って捨てられます。捨てる熱と加える熱の比は \(T_1/T_2\) で、\(T_2\) が上がるほど小さくなります。',
 [p('r',r'Pressure ratio \(r\)',r'圧力比 \(r\)',2,60,0.5,30),p('T3',r'Turbine inlet temperature \(T_3\) (K)',r'タービン入口温度 \(T_3\)（K）',900,1900,10,1600),p('eta','Component efficiency','要素の効率',0.7,1,0.01,0.9)]),
L('velocity-triangles','3. One compressor stage: velocity triangles','3. 圧縮機の 1 段：速度三角形',
 r"""A compressor stage is a row of moving blades followed by a row of fixed ones. To see what the rotor does, stand on it: subtract the blade speed \(\mathbf U\) from the air’s velocity \(\mathbf c\) to get the relative velocity \(\mathbf w\).

Try: Change the blade speed and the relative outlet angle, and watch how much the rotor turns and slows the air.

The rotor blades are curved so that they turn \(\mathbf w\) towards the axis, which slows it and raises the pressure; seen from the casing the same turning has added swirl, \(\Delta c_\theta\), in the direction of rotation. Euler’s equation says the work done on each kilogram is \(U\Delta c_\theta\), nothing more.

The stator then removes the swirl and turns its kinetic energy into more pressure. The catch is that both rows are diffusers, and a flow asked to slow down too much separates.""",
 r"""圧縮機の 1 段は、動く翼の列と、それに続く固定された翼の列です。動翼のはたらきを見るには、動翼に乗ってください。空気の速度 \(\mathbf c\) から翼の速さ \(\mathbf U\) を引くと、相対速度 \(\mathbf w\) になります。

試す：翼の速さと出口の相対角を変えて、動翼が空気をどれだけ曲げ、どれだけ遅くするかを見てください。

動翼は \(\mathbf w\) を軸の方へ曲げるように湾曲していて、それによって流れが遅くなり、圧力が上がります。同じ曲がりをケーシングから見ると、回転の方向の旋回 \(\Delta c_\theta\) が加わっています。オイラーの式によれば、1 kg あたりにする仕事は \(U\Delta c_\theta\) で、それ以上でも以下でもありません。

続いて静翼が旋回を取り除き、その運動エネルギーをさらに圧力に変えます。難点は、どちらの列もディフューザーであることで、あまりに大きく減速させようとした流れは、はがれてしまいます。""",
 [('Work on each kilogram','1 kg あたりの仕事',r"\begin{aligned}\Delta h_0&=U(c_{\theta2}-c_{\theta1})\\&=Uc_x(\tan\beta_1-\tan\beta_2)\end{aligned}"),
  ('Flow, loading, reaction','流量係数、負荷係数、反動度',r"\begin{aligned}\phi&=\frac{c_x}{U}\\\psi&=\frac{\Delta h_0}{U^2}\\R&=1-\frac{c_{\theta1}+c_{\theta2}}{2U}\end{aligned}"),
  ('Limit on slowing','減速の限界',r"\frac{w_2}{w_1}=\frac{\cos\beta_1}{\cos\beta_2}\gtrsim0.72"),
  ('Pressure ratio','圧力比',r"\frac{p_{03}}{p_{01}}=\Bigl(1+\frac{\eta\,\Delta T_0}{T_{01}}\Bigr)^{\gamma/(\gamma-1)}")],
 r'With blade speed 300 m/s, axial velocity 160 m/s, inlet swirl \(15^\circ\) and a relative outlet angle of \(45^\circ\): \(c_{\theta1}=42.9\) m/s, \(\beta_1=58.1^\circ\), \(c_{\theta2}=140\) m/s. The work is \(300\times97.1=29.1\) kJ/kg, a temperature rise of 29.0 K and, at 0.90 efficiency from 288 K, a pressure ratio of 1.355. The de Haller number is \(\cos58.1^\circ/\cos45^\circ=0.747\), just inside the limit. At about 1.3 per stage it takes roughly a dozen stages to reach an overall ratio of 30.',
 r'翼の速さ 300 m/s、軸方向の速さ 160 m/s、入口の旋回 \(15^\circ\)、出口の相対角 \(45^\circ\) のとき、\(c_{\theta1}=42.9\) m/s、\(\beta_1=58.1^\circ\)、\(c_{\theta2}=140\) m/s です。仕事は \(300\times97.1=29.1\) kJ/kg、温度上昇は 29.0 K で、288 K から効率 0.90 のとき圧力比は 1.355 です。デ・ハラー数は \(\cos58.1^\circ/\cos45^\circ=0.747\) で、限界のすぐ内側にあります。1 段あたり約 1.3 なので、全体の圧力比 30 に達するには、およそ 12 段が必要です。',
 r'This is a mean-line picture at one radius with the same axial velocity through the stage; real blades are twisted because \(U\) grows with radius. The de Haller limit of about 0.72 is a rule of thumb for the onset of heavy losses, not a sharp boundary, and the stage efficiency of 0.90 is assumed, not computed. Angles are measured from the axial direction.',
 r'これは、一つの半径での平均線の図で、段を通じて軸方向の速さが同じだとしています。実際の翼は、\(U\) が半径とともに増えるのでねじれています。約 0.72 というデ・ハラーの限界は、損失が大きくなり始める目安で、はっきりした境界ではありません。段の効率 0.90 は仮定した値で、計算した値ではありません。角度は軸方向から測っています。',
 'Why can a turbine stage do far more work than a compressor stage?','タービンの 1 段が、圧縮機の 1 段よりはるかに多くの仕事をできるのはなぜですか？',
 r'In a turbine the pressure falls along the blade passages, so the flow accelerates and stays attached even when it is turned through a hundred degrees or more. In a compressor the pressure rises, the boundary layers are pushed backwards, and only twenty or thirty degrees of turning are possible before the flow separates.',
 r'タービンでは、翼の間の流路に沿って圧力が下がるので、流れは加速し、100 度以上曲げてもはがれません。圧縮機では圧力が上がり、境界層が押し戻されるので、流れがはがれる前に曲げられるのは 20 度から 30 度だけです。',
 [p('U',r'Blade speed \(U\) (m/s)',r'翼の速さ \(U\)（m/s）',150,450,5,300),p('cx',r'Axial velocity \(c_x\) (m/s)',r'軸方向の速さ \(c_x\)（m/s）',100,250,5,160),p('a1',r'Inlet swirl \(\alpha_1\) (°)',r'入口の旋回 \(\alpha_1\)（°）',0,40,1,15),p('b2',r'Relative outlet angle \(\beta_2\) (°)',r'出口の相対角 \(\beta_2\)（°）',0,60,1,45)])])
