# Addition by hand: rocket engines (exec'd by build.py). Lab 1 is 3D.
add_expansion('rocket-engines','Rocket engines: the nozzle and the rocket equation','ロケットエンジン：ノズルとロケット方程式','A rocket engine carries everything it burns, so all of its thrust has to come from throwing its own propellant backwards as fast as possible. The chamber turns the propellant into a hot gas at high pressure, and the bell-shaped nozzle turns that heat into speed: the gas reaches the speed of sound exactly at the narrowest point, the throat, and keeps accelerating in the widening bell to four or five times that. How well the bell is matched to the outside air decides how much thrust it gives, and the speed of the exhaust, through the rocket equation, decides how much of a rocket must be propellant and why rockets are built in stages. These experiments run a cut-open engine and its plume, stage a launcher, and compare the turbopump cycles that feed the chamber.','ロケットエンジンは燃やすものをすべて自分で運ぶので、推力はすべて、自分の推進剤をできるだけ速く後ろへ投げ出すことから得なければなりません。燃焼室は推進剤を高温高圧のガスに変え、ベル形のノズルはその熱を速さに変えます。ガスは最も細いところ、スロートでちょうど音速に達し、広がっていくベルの中でその 4 倍から 5 倍まで加速し続けます。ベルが外気にどれだけ合っているかで推力が決まり、排気の速さが、ロケット方程式を通じて、ロケットのどれだけを推進剤にしなければならないか、そしてなぜロケットを多段にするのかを決めます。ここでの実験では、切り開いたエンジンとその噴流を動かし、ロケットを多段にし、燃焼室に推進剤を送るターボポンプのサイクルを比べます。','engineering','Thermodynamics of ideal gases, momentum and thrust, logarithms, compressible flow','理想気体の熱力学、運動量と推力、対数、圧縮性流れ','M. Martinez-Sanchez · Rocket Propulsion (MIT OpenCourseWare 16.512 lecture notes)','https://ocw.mit.edu/courses/16-512-rocket-propulsion-fall-2005/pages/lecture-notes/',[
L('rocket-nozzle','1. The bell nozzle and its plume','1. ベルノズルとその噴流',
 r"""In the combustion chamber the gas is nearly at rest, at a pressure of tens of atmospheres and about 3500 K. A subsonic gas speeds up when its channel narrows, but a supersonic one speeds up when its channel widens, so the only way to go faster than sound is to squeeze the gas through a throat and then let it spread into a diverging bell.

Try: Pull the nozzle lip to change the expansion ratio and climb to watch the plume open up.

In the throat the flow is exactly sonic and the mass flow is fixed by the chamber pressure and the throat area alone, \(\dot m=p_cA_t/c^*\). Downstream, the area ratio \(A/A_t\) alone sets the Mach number, and with it the pressure and temperature of the gas.

Thrust has two parts: the momentum of the jet, and the pressure difference \((p_e-p_a)A_e\) acting on the exit plane. A bell that expands the gas exactly to the outside pressure gives the most thrust; a longer one is overexpanded at sea level, and oblique shocks squeeze the plume into the bright Mach disks of a launch; a shorter one, or the same bell in thin air, is underexpanded and its plume balloons outward.""",
 r"""燃焼室の中では、ガスはほとんど止まっていて、圧力は数十気圧、温度は約 3500 K です。亜音速のガスは流路が細くなると速くなりますが、超音速のガスは流路が広がると速くなります。そのため、音速を超えるただ一つの方法は、ガスをスロートに通して絞り、そのあと広がるベルの中で広げることです。

試す：ノズルの縁を引いて膨張比を変え、高度を上げて噴流が広がる様子を見てください。

スロートでは流れはちょうど音速で、質量流量は燃焼室圧力とスロートの面積だけで決まり、\(\dot m=p_cA_t/c^*\) です。下流では面積比 \(A/A_t\) だけでマッハ数が決まり、それとともにガスの圧力と温度も決まります。

推力には二つの部分があります。ジェットの運動量と、出口面にはたらく圧力差 \((p_e-p_a)A_e\) です。ガスをちょうど外気圧まで膨張させるベルが最大の推力を出します。それより長いベルは海面で過膨張となり、斜め衝撃波が噴流を絞って、打ち上げのときに見える明るいマッハディスクができます。短いベル、あるいは同じベルでも薄い空気の中では不足膨張となり、噴流は外へふくらみます。""",
 [('Area ratio','面積比',r"\frac{A}{A_t}=\frac1M\Bigl[\frac{2}{\gamma+1}\Bigl(1+\frac{\gamma-1}{2}M^2\Bigr)\Bigr]^{\frac{\gamma+1}{2(\gamma-1)}}"),
  ('Pressure ratio','圧力比',r"\frac{p}{p_c}=\Bigl(1+\frac{\gamma-1}{2}M^2\Bigr)^{-\frac{\gamma}{\gamma-1}}"),
  ('Thrust','推力',r"F=C_Fp_cA_t"),
  ('Thrust coefficient','推力係数',r"\begin{aligned}C_F={}&\sqrt{\frac{2\gamma^2}{\gamma-1}\Bigl(\frac{2}{\gamma+1}\Bigr)^{\frac{\gamma+1}{\gamma-1}}\Bigl[1-\Bigl(\frac{p_e}{p_c}\Bigr)^{\frac{\gamma-1}{\gamma}}\Bigr]}\\&{}+\frac{p_e-p_a}{p_c}\,\varepsilon\end{aligned}"),
  ('Specific impulse','比推力',r"I_{sp}=\frac{c^*C_F}{g_0}")],
 r'Take a hydrogen engine with \(p_c=20\) MPa, a throat 0.262 m across and an expansion ratio of 30. The gas (\(\gamma=1.2\), 13 g/mol, 3500 K) has \(c^*=2307\) m/s, so 467 kg of propellant pass each second. The area–Mach relation gives an exit Mach number of 4.04 and an exit pressure of 60.2 kPa. At sea level that is below the 101.3 kPa outside, so the nozzle is overexpanded: \(C_F=1.707\), \(I_{sp}=401.6\) s and 1.84 MN of thrust, with the first Mach disk about 1.5 exit diameters behind the nozzle. In vacuum the same engine gives \(C_F=1.859\), 437.4 s and 2.01 MN. The bell that would be ideal at sea level has \(\varepsilon=20.0\); stretched to 80, the engine reaches 455.7 s in vacuum but its exit pressure falls to 17.4 kPa, and at sea level the flow would separate from the wall.',
 r'\(p_c=20\) MPa、スロートの直径 0.262 m、膨張比 30 の水素エンジンを考えます。ガス（\(\gamma=1.2\)、13 g/mol、3500 K）の \(c^*\) は 2307 m/s なので、毎秒 467 kg の推進剤が流れます。面積とマッハ数の関係から、出口マッハ数は 4.04、出口圧力は 60.2 kPa です。海面では外の 101.3 kPa より低いので、ノズルは過膨張です。\(C_F=1.707\)、\(I_{sp}=401.6\) s、推力は 1.84 MN で、最初のマッハディスクはノズルの後ろ、出口直径の約 1.5 倍のところにできます。真空中では同じエンジンが \(C_F=1.859\)、437.4 s、2.01 MN を出します。海面で適正となるベルは \(\varepsilon=20.0\) です。80 まで伸ばすと、真空では 455.7 s に達しますが、出口圧力は 17.4 kPa まで下がり、海面では流れが壁からはがれてしまいます。',
 r'The flow is quasi-one-dimensional, isentropic and frozen, with a constant \(\gamma=1.2\); real nozzles lose a few percent to divergence, boundary layers and chemistry. The bell follows Rao’s 80 percent contour with angles read from his charts. The 40 percent separation threshold is Summerfield’s rule of thumb, not a sharp boundary. The plume is a sketch: its first shock crossing comes from the oblique-shock relation when overexpanded and from Pack’s cell length when underexpanded, and its later decay is drawn, not computed. Particle speeds are compressed for viewing.',
 r'流れは準一次元、等エントロピー、凍結流で、\(\gamma=1.2\) は一定としています。実際のノズルは、広がり、境界層、化学反応で数パーセントを失います。ベルはラオの 80% 輪郭に従い、角度は彼の図表から読み取っています。40% というはく離のしきい値はサマーフィールドの目安で、はっきりした境界ではありません。噴流は略図です。最初の衝撃波の交差点は、過膨張なら斜め衝撃波の関係から、不足膨張ならパックのセル長から求めていますが、その後の減衰は計算ではなく描いたものです。粒子の速さは、見やすいように縮めています。',
 'Why does an upper-stage engine have a much longer nozzle than a first-stage engine burning the same propellants?','同じ推進剤を燃やすのに、上段のエンジンが 1 段目のエンジンよりずっと長いノズルをもつのはなぜですか？',
 r'Thrust is greatest when the exit pressure matches the outside pressure. Near vacuum that pressure is almost zero, so a large expansion ratio keeps adding thrust; at sea level the same bell would be badly overexpanded, lose thrust through \((p_e-p_a)A_e\), and risk flow separation.',
 r'推力は、出口圧力が外気圧と等しいときに最大になります。真空に近いところではその圧力はほぼ 0 なので、大きな膨張比ほど推力が増え続けます。海面では同じベルはひどい過膨張となり、\((p_e-p_a)A_e\) で推力を失い、流れのはく離の危険もあります。',
 [p('eps',r'Expansion ratio \(\varepsilon=A_e/A_t\)',r'膨張比 \(\varepsilon=A_e/A_t\)',4,80,1,30),p('pc',r'Chamber pressure \(p_c\) (MPa)',r'燃焼室圧力 \(p_c\)（MPa）',3,25,0.5,20),p('alt','Altitude (km)','高度（km）',0,80,1,0)]),
L('rocket-staging','2. The rocket equation and staging','2. ロケット方程式と多段化',
 r"""A rocket gains speed by throwing mass backwards at the exhaust speed \(c\), and each bit of propellant it burns makes the rest lighter and easier to push. Adding up those small kicks gives Tsiolkovsky’s equation: the velocity change is \(c\) times the logarithm of the ratio of starting to final mass.

Try: Play the burn to see the two vehicles drain their tanks side by side.

The logarithm is merciless. Every extra kilometer per second multiplies the required mass ratio by the same factor, so a rocket that must reach orbit, about 9.4 km/s including gravity and drag losses, has to be mostly propellant. A single stage also has to carry its empty tanks and engines all the way up; once its structure is a fraction \(s\) of its mass, no amount of propellant can take it past \(c\ln(1/s)\).

Staging gets round that by throwing the empty structure away. For identical stages the best split gives each stage the same payload ratio, the gain from each extra stage is smaller than the one before, and the limit of infinitely many stages is \(c(1-s)\ln(1/\pi)\).""",
 r"""ロケットは、質量を排気速度 \(c\) で後ろへ投げ出して速さを得ます。推進剤を少し燃やすごとに残りは軽くなり、押しやすくなります。その小さな加速を足し合わせると、ツィオルコフスキーの式になります。速度変化は、\(c\) に、初めの質量と最後の質量の比の対数を掛けたものです。

試す：燃焼を再生して、2 機がタンクを空にしていく様子を並べて見てください。

この対数は容赦がありません。1 km/s 増やすごとに、必要な質量比は同じ倍率で掛け算で増えていくので、重力と抗力による損失を含めて約 9.4 km/s が必要な軌道投入のロケットは、ほとんどが推進剤でなければなりません。1 段式は空のタンクとエンジンも最後まで運ばなければならず、構造が質量の割合 \(s\) を占めるなら、どれだけ推進剤を積んでも \(c\ln(1/s)\) を超えられません。

多段化は、空になった構造を捨てることでこれを回避します。同じ段を重ねる場合、最良の分け方は各段のペイロード比を等しくすることで、段を増やすごとの利得は前の段より小さくなり、無限に段を重ねた極限は \(c(1-s)\ln(1/\pi)\) です。""",
 [('Rocket equation','ロケット方程式',r"\begin{aligned}\Delta v&=c\ln\frac{m_0}{m_f}\\c&=I_{sp}g_0\end{aligned}"),
  ('One stage','1 段式',r"\Delta v_1=c\ln\frac{1}{s+(1-s)\pi}"),
  ('Identical stages','同じ段を N 段',r"\Delta v_N=Nc\ln\frac{1}{s+(1-s)\pi^{1/N}}"),
  ('Limit of many stages','段数を増やした極限',r"\lim_{N\to\infty}\Delta v_N=c(1-s)\ln\frac1\pi")],
 r'With \(I_{sp}=350\) s the exhaust speed is \(c=3.432\) km/s. Let every stage keep 8 percent of its own mass as structure and let the payload be 2 percent of the lift-off mass. One stage has a mass ratio of \(1/(0.08+0.92\times0.02)=10.16\) and reaches 7.96 km/s, short of orbit; its ceiling, with no payload at all, would be \(3.432\ln12.5=8.67\) km/s. Split into two identical stages, each carrying \(\sqrt{0.02}=14.1\) percent of its mass as payload, each stage has a mass ratio of 4.76 and together they give 10.71 km/s, enough for orbit with margin. Three stages give 11.42 km/s and infinitely many 12.35 km/s: the second stage is worth 2.75 km/s, the third only 0.71.',
 r'\(I_{sp}=350\) s なら、排気速度は \(c=3.432\) km/s です。各段が自分の質量の 8% を構造としてもち、ペイロードが打ち上げ質量の 2% だとします。1 段式の質量比は \(1/(0.08+0.92\times0.02)=10.16\) で、到達できるのは 7.96 km/s、軌道には足りません。ペイロードがまったくないときの上限は \(3.432\ln12.5=8.67\) km/s です。同じ 2 つの段に分け、各段が自分の質量の \(\sqrt{0.02}=14.1\)% をペイロードとして運ぶと、各段の質量比は 4.76 で、合わせて 10.71 km/s となり、余裕をもって軌道に届きます。3 段なら 11.42 km/s、無限段なら 12.35 km/s です。2 段目の価値は 2.75 km/s ですが、3 段目は 0.71 km/s しかありません。',
 r'The equation ignores gravity and drag, which are folded into the 9.4 km/s budget, and assumes every stage has the same exhaust speed and structural fraction; real launchers mix propellants, and hydrogen upper stages change the best split. The burn animation uses a constant propellant flow and draws masses to scale.',
 r'この式は重力と抗力を無視していて、それらは 9.4 km/s という見積もりの中に含めています。また、すべての段が同じ排気速度と構造比をもつとしています。実際のロケットは推進剤を組み合わせ、水素を使う上段では最良の分け方が変わります。燃焼のアニメーションは推進剤の流量を一定とし、質量は縮尺どおりに描いています。',
 'Why can a single stage never exceed \\(c\\ln(1/s)\\), however much propellant it carries?','1 段式は、どれだけ推進剤を積んでも \\(c\\ln(1/s)\\) を超えられないのはなぜですか？',
 r'At burnout it still carries its structure, which is a fraction \(s\) of the stage. Even with no payload the mass ratio is at most \(1/s\), so \(\Delta v\le c\ln(1/s)\); adding propellant also adds tank mass in proportion.',
 r'燃え尽きたときにも、段の割合 \(s\) を占める構造はまだ残っています。ペイロードがなくても質量比は最大で \(1/s\) なので、\(\Delta v\le c\ln(1/s)\) です。推進剤を増やせば、それに比例してタンクの質量も増えます。',
 [p('isp',r'Specific impulse \(I_{sp}\) (s)',r'比推力 \(I_{sp}\)（s）',250,460,5,350),p('s',r'Structural fraction \(s\)',r'構造比 \(s\)',0.04,0.2,0.01,0.08),p('pay',r'Payload fraction \(\pi\) (%)',r'ペイロード比 \(\pi\)（%）',0.5,10,0.1,2)]),
L('turbopump-cycles','3. Turbopump cycles','3. ターボポンプのサイクル',
 r"""A large engine swallows hundreds of kilograms of propellant a second, and it has to be pushed into a chamber at two hundred atmospheres. Only pumps can do that without impossibly heavy tanks, and the pumps need tens of megawatts, which a turbine on the same shaft supplies from the propellants themselves. How the turbine gets its hot gas defines the cycle.

Try: Choose a cycle, drag the chamber pressure and watch the turbine balance.

In a gas generator a small side flow is burned fuel-rich, drives the turbine and is dumped overboard: simple, but that flow is wasted, and because pump work grows in proportion to chamber pressure, the waste grows with it.

In staged combustion a preburner takes all the fuel and part of the oxidizer, drives the turbine, and then the whole flow goes on into the main chamber, so nothing is lost; the price is that the pumps must also supply the turbine’s pressure drop. In an expander there is no burner at all: hydrogen heated in the cooling jacket spins the turbine. The two closed cycles each reach a pressure at which the turbine can no longer pay for the pumps.""",
 r"""大型エンジンは毎秒数百キログラムの推進剤を飲み込み、それを 200 気圧の燃焼室に押し込まなければなりません。途方もなく重いタンクなしにそれができるのはポンプだけで、ポンプには数十メガワットが必要です。それを同じ軸のタービンが、推進剤そのものからまかないます。タービンが高温ガスをどう得るかが、サイクルを決めます。

試す：サイクルを選び、燃焼室圧力をドラッグして、タービンのつり合いを見てください。

ガス発生器サイクルでは、わずかな分流を燃料過多で燃やしてタービンを回し、機外へ捨てます。単純ですが、その流れは無駄になり、ポンプの仕事は燃焼室圧力に比例して増えるので、無駄もそれとともに増えます。

二段燃焼サイクルでは、プリバーナーがすべての燃料と一部の酸化剤を受け取ってタービンを回し、そのあと全流量が主燃焼室へ進むので、何も失われません。代わりに、ポンプはタービンでの圧力降下の分も上乗せしなければなりません。エキスパンダーサイクルには燃焼器がまったくなく、冷却ジャケットで温まった水素がタービンを回します。二つの閉じたサイクルは、どちらもある圧力でタービンがポンプの仕事をまかなえなくなります。""",
 [('Pump work','ポンプの仕事',r"w_p=\frac{\Delta p}{\bar\rho\,\eta_p}"),
  ('Turbine work','タービンの仕事',r"w_t=c_pT_t\,\eta_t\Bigl(1-\Pi^{-(\gamma-1)/\gamma}\Bigr)"),
  ('Gas generator','ガス発生器サイクル',r"\begin{aligned}f&=\frac{w_p}{w_t}\\I_{sp}&=(1-f)I_{sp,c}+fI_{sp,d}\end{aligned}"),
  ('Closed cycle','閉じたサイクル',r"\begin{aligned}&f\,c_pT_t\eta_t\bigl(1-\Pi^{-(\gamma-1)/\gamma}\bigr)\\&\quad=\frac{k\,p_c\,\Pi}{\bar\rho\,\eta_p}\end{aligned}")],
 r'Hydrogen and oxygen at a mixture ratio of 6 average 361 kg/m³, so lifting a kilogram by 1 MPa costs 3.96 kJ at 70 percent pump efficiency. A gas-generator engine at 10 MPa needs a pump discharge of 17 MPa, 67.2 kJ/kg; its turbine, at 1000 K and a pressure ratio of 20, gets 2.68 MJ from each kilogram it burns, so 2.51 percent of the flow is dumped at 258 s and the engine delivers 412.2 s instead of the chamber’s 416.2 s. A staged-combustion engine at 20 MPa sends 21.4 percent of its flow through a 1000 K turbine: the balance needs a turbine pressure ratio of 1.49 and a pump discharge of 35.4 MPa, and it delivers the full 429.9 s. Above 25.7 MPa no pressure ratio balances. The expander, with hydrogen reaching about 220 K, stops at 6.1 MPa.',
 r'混合比 6 の水素と酸素の平均密度は 361 kg/m³ なので、1 kg を 1 MPa 押し上げるには、ポンプ効率 70% で 3.96 kJ かかります。10 MPa のガス発生器エンジンは 17 MPa のポンプ吐出圧力を必要とし、それは 67.2 kJ/kg です。そのタービンは 1000 K、圧力比 20 で、燃やす 1 kg ごとに 2.68 MJ を得るので、流量の 2.51% が 258 s で捨てられ、エンジンは燃焼室の 416.2 s ではなく 412.2 s を出します。20 MPa の二段燃焼エンジンは、流量の 21.4% を 1000 K のタービンに通します。つり合いにはタービン圧力比 1.49、ポンプ吐出圧力 35.4 MPa が必要で、エンジンは 429.9 s をそのまま出します。25.7 MPa を超えると、どの圧力比でもつり合いません。水素が約 220 K に達するエキスパンダーは、6.1 MPa で止まります。',
 r'This is a power balance with round numbers, not an engine design: one shaft drives both pumps, the hot-gas properties are constant, pump and turbine efficiencies are assumed, and the jacket heat of the expander follows Bartz’s scaling from a calibration near 4 MPa. Real staged-combustion engines also run oxygen-rich or full-flow to go higher. Specific impulse is for vacuum with every nozzle expanding to 30 kPa.',
 r'これは丸めた数値によるパワーのつり合いで、エンジンの設計ではありません。1 本の軸が両方のポンプを駆動し、高温ガスの性質は一定とし、ポンプとタービンの効率は仮定した値です。エキスパンダーのジャケットの熱は、4 MPa 付近での較正からバーツの比例則に従わせています。実際の二段燃焼エンジンは、さらに高い圧力に達するために、酸素過多や全流量型でも運転されます。比推力は真空中の値で、どのノズルも 30 kPa まで膨張させています。',
 'Why does the gas-generator penalty grow with chamber pressure?','ガス発生器の損失が燃焼室圧力とともに大きくなるのはなぜですか？',
 r'The pump work per kilogram is proportional to the pressure it must deliver, while the work each kilogram of turbine gas can give is fixed by its temperature and pressure ratio. So the share of propellant burned only to drive the turbine, and dumped, rises in proportion to chamber pressure.',
 r'1 kg あたりのポンプ仕事は送り出す圧力に比例しますが、タービンガス 1 kg が出せる仕事は、その温度と圧力比で決まっています。そのため、タービンを回すためだけに燃やして捨てる推進剤の割合は、燃焼室圧力に比例して増えます。',
 [c('cyc','Cycle','サイクル',0,2,1,0,[['Gas generator','ガス発生器'],['Staged combustion','二段燃焼'],['Expander','エキスパンダー']]),p('pc',r'Chamber pressure \(p_c\) (MPa)',r'燃焼室圧力 \(p_c\)（MPa）',2,30,0.5,10),p('Tt',r'Turbine inlet temperature \(T_t\) (K)',r'タービン入口温度 \(T_t\)（K）',700,1200,10,1000)])])
