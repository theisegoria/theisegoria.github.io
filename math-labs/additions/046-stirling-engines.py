# Addition by hand: Stirling engines (exec'd by build.py). All three labs are 3D.
add_expansion('stirling-engines','Stirling engines: heat into motion','スターリングエンジン：熱を動きに変える',r"""A Stirling engine burns nothing inside itself. A fixed charge of gas, usually helium or hydrogen, is sealed between two spaces, one kept hot by a heater and one kept cold by a cooler, and two pistons shuffle it back and forth between them.

Gas that expands while it is mostly hot pushes harder than the same gas compressed while it is mostly cold, and the difference turns the crank. On its way between the spaces the gas passes through the regenerator, a stack of fine wire screens that takes its heat on the way to the cold side and gives it back on the way to the hot side, and that is what lets the ideal cycle reach the Carnot efficiency.

Robert Stirling patented the engine in 1816; it runs today in submarine air-independent propulsion, in solar dish generators, in cryocoolers run backwards, and in NASA’s radioisotope power studies. These experiments run an alpha engine with the exact isothermal (Schmidt) analysis, map how the work depends on the phase between the pistons and on the volume ratio, and measure what an imperfect regenerator costs.""",r"""スターリングエンジンは内部で何も燃やしません。ふつうはヘリウムか水素の決まった量のガスが、加熱器で熱く保つ空間と冷却器で冷たく保つ空間の間に封じ込められ、二つのピストンがそのガスを二つの空間の間で行き来させます。

主に熱いときに膨張するガスは、主に冷たいときに圧縮される同じガスより強く押すので、その差がクランクを回します。空間の間を移るとき、ガスは再生器を通ります。再生器は細い金網を積み重ねたもので、低温側へ向かうガスから熱を受け取り、高温側へ向かうガスにそれを返します。理想サイクルがカルノー効率に達するのは、この再生器のおかげです。

ロバート・スターリングは 1816 年にこのエンジンの特許を取りました。今日では潜水艦の非大気依存推進、太陽熱ディッシュ発電、逆向きに運転する極低温冷凍機、NASA の放射性同位体電源の研究で使われています。ここでの実験では、厳密な等温解析（シュミット解析）でアルファ型エンジンを動かし、ピストンの間の位相と体積比によって仕事がどう変わるかを地図に描き、不完全な再生器が何を失わせるかを測ります。""",'engineering','Thermodynamics (ideal gas, isothermal work, the Carnot limit), trigonometry, piston engines','熱力学（理想気体、等温過程の仕事、カルノーの限界）、三角関数、ピストンエンジン','Israel Urieli · Stirling Cycle Machine Analysis, chapter 3: the Schmidt analysis (Ohio University; after Urieli & Berchowitz, 1984)','https://people.ohio.edu/urieli/stirling/isothermal/Schmidt.html',[
L('stirling-alpha-engine','1. An alpha engine running','1. 動いているアルファ型エンジン',
 r"""Two cylinders sit at 90° on one crank: the compression space, finned and cooled, and the expansion space, heated. Their volumes vary sinusoidally, the hot one leading by the phase angle \(\alpha\). Because the hot volume grows a quarter turn before the cold one, most of the gas is already on the hot side when the total volume is largest, and on the cold side when it is smallest.

Try: Run the engine, change \(\alpha\) and the temperatures, and watch the loop on the pressure–volume diagram open and close.

Schmidt’s analysis of 1871 keeps each space at its wall temperature and the pressure uniform, and that is enough to solve the engine exactly: the pressure is a shifted cosine in the crank angle, and the work per cycle has a closed form.""",
 r"""一つのクランクに二つのシリンダが 90° に開いて付いています。ひれで冷やす圧縮空間と、加熱する膨張空間です。体積は正弦波で変わり、高温側が位相角 \(\alpha\) だけ先行します。高温側の体積は低温側より四分の一回転早く増えるので、全体積が最大のときにはガスの大半がすでに高温側にあり、最小のときには低温側にあります。

試す：エンジンを回し、\(\alpha\) と温度を変えて、圧力・体積線図の閉曲線が開いたり閉じたりするのを見てください。

1871 年のシュミットの解析は、各空間を壁の温度に保ち、圧力を一様とします。それだけでエンジンは厳密に解けます。圧力はクランク角のずれた余弦の形になり、一サイクルの仕事は閉じた式で書けます。""",
 [('Volumes','体積',r"\begin{aligned}V_c&=V_{clc}+\tfrac12V_{swc}(1+\cos\theta)\\V_e&=V_{cle}+\tfrac12V_{swe}\bigl(1+\cos(\theta+\alpha)\bigr)\end{aligned}"),
  ('Pressure','圧力',r"p=\frac{MR}{s\,\bigl(1+b\cos(\theta+\beta)\bigr)}"),
  ('Constant s','定数 s',r"\begin{aligned}s={}&\frac{\tfrac12V_{swc}+V_{clc}+V_k}{T_k}\\&{}+\frac{V_r\ln(T_h/T_k)}{T_h-T_k}\\&{}+\frac{\tfrac12V_{swe}+V_{cle}+V_h}{T_h}\end{aligned}"),
  ('Constants b and c','定数 b と c',r"\begin{aligned}b&=\frac{c}{s}\\c&=\tfrac12\sqrt{\Bigl(\tfrac{V_{swe}\cos\alpha}{T_h}+\tfrac{V_{swc}}{T_k}\Bigr)^2+\Bigl(\tfrac{V_{swe}\sin\alpha}{T_h}\Bigr)^2}\end{aligned}"),
  ('Phase of the pressure','圧力の位相',r"\tan\beta=\frac{V_{swe}\sin\alpha/T_h}{V_{swe}\cos\alpha/T_h+V_{swc}/T_k}"),
  ('Work per cycle','一サイクルの仕事',r"\begin{aligned}W_e&=\frac{\pi V_{swe}MR\sin(\beta-\alpha)\bigl(\sqrt{1-b^2}-1\bigr)}{bs\sqrt{1-b^2}}\\W_c&=\frac{\pi V_{swc}MR\sin\beta\bigl(\sqrt{1-b^2}-1\bigr)}{bs\sqrt{1-b^2}}\end{aligned}")],
 r'Take a 60 mm bore and a 40 mm stroke in both cylinders, so each sweeps 113.1 cm³, with clearances of 0.1, a cooler of 0.15, a regenerator of 0.3 and a heater of 0.15 swept volumes, helium at a mean of 10 bar, \(T_h=900\) K, \(T_k=300\) K and \(\alpha=90^\circ\). Then \(b=0.452\), \(\beta=18.4^\circ\), and the pressure swings between 6.14 and 16.29 bar. The expansion space does \(W_e=80.6\) J per cycle and the compression space takes back \(-26.9\) J, so \(W=53.7\) J, which at 1500 rpm is 1.34 kW. With isothermal spaces \(Q_e=W_e\), so the efficiency is \(53.7/80.6=66.7\%\), exactly Carnot. The ideal Stirling cycle of the same charge between the same volumes, 123.6 to 283.5 cm³, would do 195 J: the Schmidt loop has 28% of its area.',
 r'両方のシリンダを内径 60 mm、行程 40 mm とすると、それぞれの行程容積は 113.1 cm³ です。すきま容積を行程容積の 0.1 倍、冷却器を 0.15 倍、再生器を 0.3 倍、加熱器を 0.15 倍とし、平均 10 bar のヘリウム、\(T_h=900\) K、\(T_k=300\) K、\(\alpha=90^\circ\) とします。すると \(b=0.452\)、\(\beta=18.4^\circ\) で、圧力は 6.14 bar と 16.29 bar の間で変わります。膨張空間は一サイクルに \(W_e=80.6\) J の仕事をし、圧縮空間は \(-26.9\) J を取り戻すので \(W=53.7\) J で、1500 rpm では 1.34 kW です。空間が等温なので \(Q_e=W_e\) で、効率は \(53.7/80.6=66.7\%\)、ちょうどカルノー効率です。同じ充てん量で同じ体積の範囲 123.6〜283.5 cm³ の理想スターリングサイクルなら 195 J の仕事をします。シュミットの閉曲線の面積はその 28% です。',
 r'The Schmidt analysis is an ideal: real expansion and compression spaces are closer to adiabatic than isothermal, the heat exchangers have finite area and pressure losses, and the regenerator is imperfect, so real engines reach perhaps half to two thirds of the Carnot efficiency and less work than computed here. The regenerator gas is taken at the log-mean temperature of a linear profile. The 3D engine is drawn to proportion but not to scale, and the gas dots are spread evenly through each space.',
 r'シュミット解析は理想化です。実際の膨張空間と圧縮空間は等温より断熱に近く、熱交換器の面積は有限で圧力損失があり、再生器も不完全なので、実際のエンジンはカルノー効率のおよそ半分から三分の二にとどまり、仕事もここで計算した値より小さくなります。再生器の中のガスは、直線的な温度分布の対数平均温度にあるとしています。3D のエンジンは比率どおりに描いていますが縮尺どおりではなく、ガスの点は各空間に均一に散らしています。',
 'Why does the engine do no work when the pistons move in phase?','ピストンが同位相で動くと、なぜエンジンは仕事をしないのですか？',
 r'With \(\alpha=0\) the two volumes rise and fall together, so the share of gas on the hot side is the same whenever the total volume is the same, on the way out and on the way back. Pressure is then a function of volume alone, and the loop collapses to a line traced back and forth with zero area. In the formula \(\beta-\alpha\) and \(\beta\) are both zero and \(W_e=W_c=0\).',
 r'\(\alpha=0\) では二つの体積が一緒に増えたり減ったりするので、全体積が同じなら、行きでも帰りでも高温側にあるガスの割合は同じです。すると圧力は体積だけの関数になり、閉曲線は面積ゼロの往復する一本の線につぶれます。式では \(\beta-\alpha\) も \(\beta\) もゼロで、\(W_e=W_c=0\) です。',
 [p('alpha','Phase angle α (°)','位相角 α（°）',0,180,1,90),p('Th','Heater temperature T_h (K)','加熱器の温度 T_h（K）',400,1200,10,900),p('Tc','Cooler temperature T_c (K)','冷却器の温度 T_c（K）',280,400,5,300),p('th','Crank angle θ (°)','クランク角 θ（°）',0,360,1,60)]),
L('stirling-schmidt-map','2. The Schmidt map: phase and volume ratio','2. シュミットの地図：位相と体積比',
 r"""A designer chooses the phase angle \(\alpha\), the ratio \(\kappa=V_{swc}/V_{swe}\) of the swept volumes, and how much dead space the heat exchangers need. The Schmidt work formula turns these into a surface. Divided by a reference pressure times the total swept volume, the work depends only on \(\alpha\), \(\kappa\), the temperature ratio \(\tau=T_k/T_h\) and the dead-volume ratio \(X\), so one map serves every engine of that shape.

Try: Follow the map from a phase angle of 0 to 180° and find its single summit.

It vanishes at \(\alpha=0\) and \(180^\circ\) and has a single summit between them. Which summit depends on what is held fixed: the mean pressure, which sets the charge, or the maximum pressure, which sets the walls. The power is then simply \(W f\).""",
 r"""設計者は、位相角 \(\alpha\)、行程容積の比 \(\kappa=V_{swc}/V_{swe}\)、そして熱交換器に必要な死容積の大きさを選びます。シュミットの仕事の式は、これらを一枚の曲面に変えます。基準の圧力と全行程容積の積で割ると、仕事は \(\alpha\)、\(\kappa\)、温度比 \(\tau=T_k/T_h\)、死容積比 \(X\) だけで決まるので、一枚の地図がその形のどのエンジンにも使えます。

試す：位相角 0 から 180° まで地図をたどり、ただ一つの頂上を見つけてください。

仕事は \(\alpha=0\) と \(180^\circ\) でゼロになり、その間にただ一つの頂上をもちます。どの頂上になるかは、何を固定するかで決まります。充てん量を決める平均圧力か、壁の厚さを決める最高圧力かです。出力はそのうえで単に \(W f\) です。""",
 [('Dimensionless work','無次元の仕事',r"\frac{W}{p_{\mathrm{ref}}V_T}=F(\alpha,\kappa,\tau,X)"),
  ('Ratios','比',r"\begin{aligned}\kappa&=\frac{V_{swc}}{V_{swe}}\\\tau&=\frac{T_k}{T_h}\\X&=\frac{V_k+V_r+V_h}{V_{swe}}\end{aligned}"),
  ('Total swept volume','全行程容積',r"V_T=V_{swc}+V_{swe}"),
  ('Maximum and mean pressure','最高圧力と平均圧力',r"\begin{aligned}p_{\max}&=\frac{MR}{s(1-b)}\\p_{\mathrm{mean}}&=\frac{MR}{s\sqrt{1-b^2}}\end{aligned}"),
  ('Power','出力',r"P=Wf")],
 r'At \(\tau=1/3\) with \(X=0.5\) and equal cylinders, the work at \(\alpha=90^\circ\) is \(0.293\,p_{\mathrm{mean}}V_T\), and the best phase for \(\kappa=1\) is \(86.7^\circ\), though it does only 0.2% more work than the 90° that crankshafts make easy. The summit, at \(\alpha=86.6^\circ\) and \(\kappa=1.14\), is barely higher, at 0.295. With no dead space at all the map is sharper: the summit moves to \(\alpha=76.9^\circ\), \(\kappa=0.66\) and \(0.514\,p_{\mathrm{mean}}V_T\). Judged by the peak pressure instead, the dead-space-free optimum is \(\alpha=113^\circ\), \(\kappa=0.46\). An engine on the map with a 113 cm³ hot cylinder at 10 bar mean does 66.3 J a cycle, 1.66 kW at 1500 rpm.',
 r'\(\tau=1/3\)、\(X=0.5\)、シリンダが同じ大きさのとき、\(\alpha=90^\circ\) での仕事は \(0.293\,p_{\mathrm{mean}}V_T\) で、\(\kappa=1\) での最良の位相は \(86.7^\circ\) です。ただし、その仕事はクランク軸で作りやすい 90° のときより 0.2% 多いだけです。頂上は \(\alpha=86.6^\circ\)、\(\kappa=1.14\) で 0.295 と、わずかに高いだけです。死容積がまったくないと地図はもっと鋭くなり、頂上は \(\alpha=76.9^\circ\)、\(\kappa=0.66\)、\(0.514\,p_{\mathrm{mean}}V_T\) に移ります。最高圧力で評価すると、死容積なしの最適点は \(\alpha=113^\circ\)、\(\kappa=0.46\) です。地図の上で、高温シリンダ 113 cm³、平均 10 bar のエンジンは一サイクルに 66.3 J の仕事をし、1500 rpm で 1.66 kW です。',
 r'The map inherits every assumption of the Schmidt analysis, and real optima differ: adiabatic spaces, flow friction in the heat exchangers and the cost of a larger regenerator all push the best design. The dead volume here is split 1:2:1 between cooler, regenerator and heater, and the clearance volumes are zero. The surface height is to scale within one normalization, not between the two.',
 r'この地図はシュミット解析の仮定をすべて受け継いでおり、実際の最適点は異なります。断熱的な空間、熱交換器の流れの摩擦、大きな再生器の費用が、どれも最良の設計を動かします。ここでは死容積を冷却器、再生器、加熱器に 1:2:1 で分け、すきま容積はゼロとしています。曲面の高さは一つの正規化の中では縮尺どおりですが、二つの正規化の間では比べられません。',
 'Why does dead volume move the best phase angle towards 90°?','なぜ死容積があると最良の位相角が 90° に近づくのですか？',
 r'Dead volume is gas that never changes volume, so it damps the pressure swing: \(b\) falls and the pressure becomes nearly \(p_{\mathrm{mean}}(1-b\cos(\theta+\beta))\). In that small-\(b\) limit the work is about \(\pi p_{\mathrm{mean}}b\) times the swept volumes times sines of the phase, and the expansion work \(\propto\sin(\alpha-\beta)\) is largest when the two volume waves are in quadrature, so the optimum tends to 90° as the swing shrinks.',
 r'死容積は体積がまったく変わらないガスなので、圧力の振れを弱めます。\(b\) が小さくなり、圧力はほぼ \(p_{\mathrm{mean}}(1-b\cos(\theta+\beta))\) になります。\(b\) が小さい極限では、仕事はおよそ \(\pi p_{\mathrm{mean}}b\) に行程容積と位相の正弦を掛けたものになり、膨張の仕事 \(\propto\sin(\alpha-\beta)\) は二つの体積の波が直交するとき最大になります。そのため振れが小さくなるほど最適点は 90° に近づきます。',
 [p('alpha','Phase angle α (°)','位相角 α（°）',0,180,1,90),p('kap','Volume ratio κ = V_sw,c / V_sw,e','体積比 κ = V_sw,c / V_sw,e',0.25,4,0.01,1),p('X','Dead-volume ratio X','死容積比 X',0,2,0.05,0.5),p('Th','Heater temperature T_h (K)','加熱器の温度 T_h（K）',400,1200,10,900),c('norm','Hold fixed','固定するもの',0,1,1,0,[['mean pressure','平均圧力'],['peak pressure','最高圧力']]),p('rpm','Speed (rpm)','回転数（rpm）',300,3000,50,1500)]),
L('stirling-regenerator','3. The regenerator: the heart of the cycle','3. 再生器：サイクルの心臓',
 r"""In the ideal Stirling cycle the gas is heated at constant volume from \(T_c\) to \(T_h\) and later cooled back again. That heat, \(c_v(T_h-T_c)\) per kilogram, is larger than the heat taken in along the hot isotherm, and if the heater had to supply it the efficiency would collapse. The regenerator stores it instead: a matrix of fine screens whose temperature runs from cold to hot along the flow.

Try: Drag the thermometer and watch the efficiency climb towards Carnot only as \(\varepsilon\to1\).

Gas going to the cold side leaves its heat in the screens; gas coming back picks it up. Its effectiveness \(\varepsilon\) is the fraction returned; the heater must make up the rest.""",
 r"""理想スターリングサイクルでは、ガスは定積で \(T_c\) から \(T_h\) まで加熱され、後でまた冷やされます。その熱 1 キログラムあたり \(c_v(T_h-T_c)\) は、高温の等温線で受け取る熱より大きく、加熱器がそれを供給しなければならないなら効率は大きく下がります。再生器が代わりにそれを蓄えます。細い金網のマトリクスで、温度が流れに沿って低温から高温へ変わっています。

試す：温度計をドラッグして、\(\varepsilon\to1\) のときに限って効率がカルノー効率に近づくのを見てください。

低温側へ向かうガスは熱を金網に置いていき、戻ってくるガスがそれを拾います。有効度 \(\varepsilon\) は返される割合で、残りは加熱器が補います。""",
 [('Work','仕事',r"W=R(T_h-T_c)\ln r"),
  ('Heat supplied','供給する熱',r"Q_{\mathrm{in}}=RT_h\ln r+(1-\varepsilon)\,c_v(T_h-T_c)"),
  ('Efficiency','効率',r"\begin{aligned}\eta={}&\frac{(T_h-T_c)\ln r}{T_h\ln r+(1-\varepsilon)(T_h-T_c)/(\gamma-1)}\\&\ \xrightarrow{\ \varepsilon\to1\ }\ 1-\frac{T_c}{T_h}\end{aligned}"),
  ('Effectiveness','有効度',r"\varepsilon=\frac{T_{\mathrm{out}}-T_c}{T_h-T_c}"),
  ('Effectiveness from size','大きさから決まる有効度',r"\varepsilon=\frac{\mathrm{NTU}}{1+\mathrm{NTU}}")],
 r'Helium (\(R=2077\) J/kg·K, \(\gamma=5/3\), so \(c_v=3116\)) between 300 K and 900 K with a volume ratio of 2 does \(W=2077\times600\times\ln2=864\) kJ per kilogram and takes in 1296 kJ on the hot isotherm. The isochoric heating is \(3116\times600=1869\) kJ, 1.44 times as much. With no regenerator \(\eta=864/(1296+1869)=27.3\%\); with \(\varepsilon=0.9\) the heater supplies only 187 kJ of it and \(\eta=58.3\%\); at 0.95 it is 62.2%, and only at \(\varepsilon=1\) does it reach Carnot, 66.7%. At \(\varepsilon=0.9\) the gas reaches the heater at 840 K.',
 r'ヘリウム（\(R=2077\) J/kg·K、\(\gamma=5/3\) なので \(c_v=3116\)）が 300 K と 900 K の間で体積比 2 のサイクルをすると、1 キログラムあたりの仕事は \(W=2077\times600\times\ln2=864\) kJ で、高温の等温線で 1296 kJ を受け取ります。定積加熱は \(3116\times600=1869\) kJ で、その 1.44 倍です。再生器がなければ \(\eta=864/(1296+1869)=27.3\%\) です。\(\varepsilon=0.9\) なら加熱器が補うのは 187 kJ だけで \(\eta=58.3\%\)、0.95 では 62.2% で、カルノー効率 66.7% に達するのは \(\varepsilon=1\) のときだけです。\(\varepsilon=0.9\) では、ガスは 840 K で加熱器に着きます。',
 r'This is the ideal Stirling cycle, two isotherms and two isochores, with every loss except the regenerator’s ignored. The relation \(\varepsilon=\mathrm{NTU}/(1+\mathrm{NTU})\) holds for a balanced counterflow regenerator with linear temperature profiles; a real one also loses heat along its length by conduction and costs pumping work, which is why its screens are fine but not endless. The parcel motion in the figure is schematic; their temperatures follow the linear profiles.',
 r'これは二本の等温線と二本の等積線からなる理想スターリングサイクルで、再生器以外の損失はすべて無視しています。\(\varepsilon=\mathrm{NTU}/(1+\mathrm{NTU})\) の関係は、直線的な温度分布をもつ釣り合った対向流の再生器で成り立ちます。実際の再生器は長さ方向の熱伝導でも熱を失い、ポンプの仕事もかかるので、金網は細かくしても限りなく積むわけにはいきません。図の粒子の動きは模式的ですが、温度は直線的な分布に従っています。',
 'Why does a regenerator not change the work, only the efficiency?','再生器はなぜ仕事を変えず、効率だけを変えるのですか？',
 r'The work is the area of the cycle, and the two isochores contribute none: no volume change, no work. The regenerator only decides where the isochoric heat comes from, the matrix or the heater. With a perfect regenerator the only heat bought from outside is \(RT_h\ln r\) on the hot isotherm, and \(W/Q=1-T_c/T_h\).',
 r'仕事はサイクルの面積で、二本の等積線は何も寄与しません。体積が変わらなければ仕事もありません。再生器が決めるのは、等積の熱をマトリクスと加熱器のどちらから得るかだけです。再生器が完全なら、外から買う熱は高温の等温線上の \(RT_h\ln r\) だけで、\(W/Q=1-T_c/T_h\) です。',
 [p('eps','Regenerator effectiveness ε','再生器の有効度 ε',0,1,0.01,0.9),p('Th','Heater temperature T_h (K)','加熱器の温度 T_h（K）',400,1200,10,900),p('Tc','Cooler temperature T_c (K)','冷却器の温度 T_c（K）',280,400,5,300),p('r','Volume ratio r','体積比 r',1.2,4,0.05,2),c('gas','Working gas','作動ガス',0,2,1,0,[['helium','ヘリウム'],['hydrogen','水素'],['air','空気']])])])
