# Addition by hand: microprocessors (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('microprocessors','Microprocessors: switches, logic and the light that prints them','マイクロプロセッサ：スイッチ、論理、そしてそれを焼き付ける光',r"""A modern processor is tens of billions of transistors, each a voltage-controlled switch a few tens of nanometers across, wired into logic gates that flip billions of times a second. The transistor of the past decade is the FinFET, now giving way to gate-all-around designs at the leading edge: a thin silicon fin with the gate wrapped round three of its sides, so that a small change of gate voltage can open or close the channel decisively.

Pairs of complementary transistors make CMOS logic, which draws current only while switching, and that is what lets a chip hold billions of gates without melting. The patterns are printed on silicon wafers by projecting light through a mask with lenses of extraordinary precision, layer upon layer, more than eighty times over.

These experiments open up a FinFET and its current, build the CMOS inverter at the heart of every logic gate, and follow the light through a lithography scanner to the wafer to see why chipmakers moved to extreme ultraviolet.""",r"""現代のプロセッサは数百億個のトランジスタからなります。どれも幅が数十ナノメートルの電圧で制御されるスイッチで、毎秒何十億回も切り替わる論理ゲートに配線されています。この十年余りの主役は FinFET で、最先端では全周ゲート型に置き換わりつつあります。薄いシリコンのフィンの三つの面をゲートが包んでいて、ゲート電圧のわずかな変化でチャネルをはっきりと開け閉めできます。

相補的なトランジスタの対が CMOS 論理を作り、それは切り替わりの最中にしか電流を使いません。そのおかげでチップは溶けることなく数十億個のゲートを保てます。パターンは、マスクを通した光を驚くほど精密なレンズでシリコンウエハーに投影して焼き付けられ、層の上に層を重ねて 80 回以上繰り返されます。

ここでの実験では、FinFET とその電流の中を開いて見て、あらゆる論理ゲートの中心にある CMOS インバータを組み立て、露光装置の中の光をウエハーまで追って、半導体メーカーが極端紫外線へ移った理由を確かめます。""",'engineering','Electric circuits, the Boltzmann factor, diffraction and Fourier series','電気回路、ボルツマン因子、回折とフーリエ級数','Chris A. Mack · Fundamental Principles of Optical Lithography: The Science of Microfabrication, Wiley (2007)','https://www.lithoguru.com/textbook/',[
L('finfet','1. The FinFET: a switch that wraps the channel','1. FinFET：チャネルを包むスイッチ',
 r"""A transistor is a gate electrode separated by a few atoms of insulator from a strip of silicon between a source and a drain. A positive gate voltage pulls electrons into a thin inversion layer at the silicon surface, opening a channel.

Try: Raise the gate voltage and watch the current climb decade by decade below the threshold.

Below the threshold \(V_T\) a few electrons still diffuse over the barrier, and their number follows the Boltzmann factor, so the current rises by a decade for every \(n(kT/q)\ln10\) of gate voltage: at least 60 mV at room temperature, whatever the transistor is made of. In a planar transistor the drain also tugs on the channel and the switch leaks; wrapping the gate round a tall thin fin gives the gate the upper hand. The EKV model used here covers weak and strong inversion in one formula.""",
 r"""トランジスタは、数原子分の絶縁体を隔てて、ソースとドレインの間のシリコンの帯の上に置かれたゲート電極です。正のゲート電圧はシリコンの表面の薄い反転層に電子を引き寄せ、チャネルを開きます。

試す：ゲート電圧を上げ、しきい値より下で電流が 10 倍ずつ増えていく様子を見てください。

しきい値 \(V_T\) より下でも少数の電子が障壁を越えて拡散し、その数はボルツマン因子に従うので、電流はゲート電圧 \(n(kT/q)\ln10\) ごとに 10 倍に増えます。室温ではトランジスタの材料によらず少なくとも 60 mV です。平面型のトランジスタではドレインもチャネルを引っ張り、スイッチが漏れます。背が高く薄いフィンをゲートで包むと、ゲートが優位に立ちます。ここで使う EKV モデルは、弱反転と強反転を一つの式で扱います。""",
 [('Drain current','ドレイン電流',r"I_D=I_S\Bigl[F\Bigl(\frac{V_P}{\phi_t}\Bigr)-F\Bigl(\frac{V_P-V_D}{\phi_t}\Bigr)\Bigr]"),
  ('EKV function and pinch-off voltage','EKV 関数とピンチオフ電圧',r"\begin{aligned}F(v)&=\ln^2\bigl(1+e^{v/2}\bigr)\\V_P&=\frac{V_G-V_T}{n}\end{aligned}"),
  ('Thermal voltage','熱電圧',r"\phi_t=\frac{kT}{q}"),
  ('Subthreshold swing','サブスレッショルド係数',r"S=n\,\phi_t\ln10"),
  ('Pull of the drain','ドレインの影響',r"V_T=V_{T0}-\eta V_D")],
 r'With \(n=1.25\) at \(27^\circ\)C the subthreshold swing is \(1.25\times25.9\ \mathrm{mV}\times2.303=74\) mV per decade. At \(V_G=V_D=0.75\) V each fin carries 113 µA; with the gate at 0 V it still leaks 0.42 nA, an on/off ratio of 270 000. At \(85^\circ\)C the swing widens to 89 mV/decade and the leakage grows to 7.8 nA per fin, nearly twenty times more, which is why hot chips waste power. Across ten billion transistors, a nanoamp each is ten amperes.',
 r'\(n=1.25\)、\(27^\circ\)C ではサブスレッショルド・スイングは \(1.25\times25.9\ \mathrm{mV}\times2.303=74\) mV/桁 です。\(V_G=V_D=0.75\) V で各フィンは 113 µA を流し、ゲートが 0 V でも 0.42 nA 漏れます。オン/オフ比は 27 万です。\(85^\circ\)C ではスイングは 89 mV/桁 に広がり、漏れ電流はフィン 1 本あたり 7.8 nA と 20 倍近くに増えます。熱いチップが電力を無駄にするのはこのためです。100 億個のトランジスタが 1 nA ずつ漏れれば 10 A になります。',
 r'The device parameters are representative of a recent FinFET node, not of a particular process; real transistors add series resistance, velocity saturation and quantum confinement in the fin. The 3D drawing is to scale for the fin and gate dimensions; the electrons are a picture of where the inversion charge sits and how fast it flows (on a logarithmic speed scale), not individual carriers.',
 r'デバイスのパラメータは最近の FinFET の世代の代表的な値で、特定の工程のものではありません。実際のトランジスタには、直列抵抗、速度飽和、フィンの中での量子閉じ込めが加わります。3D の図はフィンとゲートの寸法について縮尺どおりです。電子は、反転電荷がどこにあり、どれだけ速く流れるか（速さは対数目盛）を表す絵で、個々のキャリアではありません。',
 'Why can a transistor not be switched off more sharply than 60 mV per decade at room temperature?','室温でトランジスタを 1 桁あたり 60 mV より鋭く切れないのはなぜですか？',
 r'Below threshold the current is carried by electrons with enough thermal energy to cross the source barrier, a population that follows \(e^{-E/kT}\). The gate can lower the barrier at best one-for-one with its voltage, so the current changes by at most a factor \(e\) per \(kT/q\), that is a decade per \((kT/q)\ln10=60\) mV at 300 K.',
 r'しきい値より下では、電流はソースの障壁を越えるだけの熱エネルギーをもつ電子が運び、その数は \(e^{-E/kT}\) に従います。ゲートは障壁を、せいぜい自分の電圧と同じだけしか下げられないので、電流は \(kT/q\) あたり最大で \(e\) 倍、すなわち 300 K で \((kT/q)\ln10=60\) mV あたり 1 桁しか変わりません。',
 [p('vg',r'Gate voltage \(V_G\) (V)',r'ゲート電圧 \(V_G\)（V）',0,1,0.01,0.75),p('vd',r'Drain voltage \(V_D\) (V)',r'ドレイン電圧 \(V_D\)（V）',0.05,1,0.01,0.75),p('vdd',r'Supply \(V_{DD}\) (V)',r'電源電圧 \(V_{DD}\)（V）',0.4,1,0.01,0.75),p('temp',r'Temperature (°C)',r'温度（°C）',-40,125,1,27)]),
L('cmos-inverter','2. CMOS logic: the inverter and the cost of a switch','2. CMOS 論理：インバータと切り替えのコスト',
 r"""Stack an n-type transistor, which conducts when its gate is high, under a p-type transistor, which conducts when its gate is low, and tie their gates together. When the input is low the p-type pulls the output up to \(V_{DD}\); when it is high the n-type pulls it down to zero.

Try: Move the input voltage from low to high and watch the output flip.

One of the pair is always off, so in either state the only current is leakage: this complementary arrangement, CMOS, is why logic can be packed by the billion. Every gate, NAND and NOR included, is a variation on it.

The price of a switch is the charge on the wiring and gates it drives, \(CV_{DD}\), dumped once per cycle, so the power is \(\alpha CV_{DD}^2f\). Lowering \(V_{DD}\) saves power quadratically but slows the transistors.""",
 r"""ゲートが高いときに導通する n 型トランジスタを、ゲートが低いときに導通する p 型トランジスタの下に積み、ゲートどうしをつなぎます。入力が低いと p 型が出力を \(V_{DD}\) まで引き上げ、高いと n 型が出力をゼロまで引き下げます。

試す：入力電圧を低から高へ動かし、出力が反転する様子を見てください。

対の一方は常に切れているので、どちらの状態でも流れるのは漏れ電流だけです。この相補的な配置、CMOS のおかげで、論理を数十億個も詰め込めます。NAND や NOR を含むあらゆるゲートは、これの変形です。

切り替えの代価は、駆動する配線とゲートの電荷 \(CV_{DD}\) で、それを 1 周期に 1 回捨てるので、電力は \(\alpha CV_{DD}^2f\) です。\(V_{DD}\) を下げると電力は 2 乗で減りますが、トランジスタは遅くなります。""",
 [('Transfer curve','伝達特性',r"\begin{aligned}&I_{n}(V_{\rm in},V_{\rm out})\\&\quad=I_{p}(V_{DD}-V_{\rm in},V_{DD}-V_{\rm out})\end{aligned}"),
  ('Switching power','切り替えの電力',r"P_{\rm dyn}=\alpha CV_{DD}^2f"),
  ('Energy per switch','一回の切り替えのエネルギー',r"E_{\rm switch}=CV_{DD}^2"),
  ('Delay','遅延',r"t_{\rm delay}\propto\frac{CV_{DD}}{I_{\rm on}}\propto\frac{V_{DD}}{(V_{DD}-V_T)^{a}}")],
 r'With \(V_{DD}=0.75\) V and the p-type transistor twice as wide as the n-type (holes being about half as mobile as electrons), the switching threshold sits at the midpoint, 0.375 V. A chip with switched capacitance 1 nF, activity 0.1 and clock 4 GHz dissipates \(0.1\times10^{-9}\times0.75^2\times4\times10^9=0.225\) W per nanofarad. Dropping to 0.6 V cuts the energy per switch to \((0.6/0.75)^2=64\%\), but each gate becomes about 1.4 times slower.',
 r'\(V_{DD}=0.75\) V で、p 型トランジスタの幅を n 型の 2 倍にすると（正孔の移動度は電子の約半分なので）、スイッチングしきい値はちょうど中点の 0.375 V になります。切り替わる容量 1 nF、活性率 0.1、クロック 4 GHz のチップは \(0.1\times10^{-9}\times0.75^2\times4\times10^9=0.225\) W を消費します。0.6 V に下げると切り替えあたりのエネルギーは \((0.6/0.75)^2=64\%\) になりますが、各ゲートは約 1.4 倍遅くなります。',
 r'The inverter uses the same compact model for both transistors, with the p-type scaled by its width ratio and a hole mobility half that of electrons; real p-type FinFETs use strained silicon germanium to narrow that gap. The delay curve is the alpha-power law with exponent 1.3, a common empirical fit.',
 r'インバータでは両方のトランジスタに同じコンパクトモデルを使い、p 型は幅の比と、電子の半分の正孔移動度で尺度を変えています。実際の p 型 FinFET はひずみシリコンゲルマニウムを使ってこの差を縮めています。遅延の曲線は指数 1.3 のアルファべき乗則で、よく使われる経験的な当てはめです。',
 'Why does a CMOS gate draw almost no current when it is not switching?','CMOS のゲートが切り替わっていないとき、ほとんど電流を使わないのはなぜですか？',
 r'In either steady state one transistor of each complementary pair is off, so there is no conducting path from \(V_{DD}\) to ground; only subthreshold leakage flows. Current flows mainly to charge or discharge the output capacitance during a transition, plus a brief short-circuit current while both transistors are partly on.',
 r'どちらの定常状態でも、相補的な対の一方のトランジスタは切れているので、\(V_{DD}\) からグラウンドへの導通経路がなく、流れるのはサブスレッショルドの漏れ電流だけです。電流が流れるのは主に遷移の最中に出力の容量を充放電するときで、それに両方のトランジスタが一部導通している間の短い貫通電流が加わります。',
 [p('vdd',r'Supply \(V_{DD}\) (V)',r'電源電圧 \(V_{DD}\)（V）',0.35,1.2,0.01,0.75),p('vin',r'Input \(V_{\rm in}\) (V)',r'入力 \(V_{\rm in}\)（V）',0,1.2,0.01,0.3),p('beta',r'Width ratio \(W_p/W_n\)',r'幅の比 \(W_p/W_n\)',0.5,4,0.1,2)]),
L('lithography','3. Lithography: printing with light','3. リソグラフィ：光で焼き付ける',
 r"""A scanner shines light through a mask and a lens demagnifies the pattern four times onto a wafer coated with photoresist. A periodic mask diffracts the light into orders leaving at angles \(\sin\theta=m\lambda/p\); the lens, of numerical aperture NA, accepts only those within \(\sin\theta\le\mathrm{NA}\). An image needs at least two orders to interfere, so with on-axis light the finest pitch is \(\lambda/\mathrm{NA}\).

Try: Tilt the illumination, then shorten the wavelength, and watch the finest pitch shrink.

Tilting the illumination so that the zeroth order enters at one edge of the pupil lets the first order in at the other, halving the limit to \(\lambda/(2\mathrm{NA})\) for fully off-axis light. Beyond that only a shorter wavelength helps: from 193 nm argon fluoride light, with water between lens and wafer to reach NA 1.35, to 13.5 nm extreme ultraviolet, reflected from mirrors because no glass transmits it.""",
 r"""露光装置はマスクに光を通し、レンズがパターンを 4 分の 1 に縮小して、フォトレジストを塗ったウエハーに投影します。周期的なマスクは光を角度 \(\sin\theta=m\lambda/p\) の回折次数に分け、開口数 NA のレンズは \(\sin\theta\le\mathrm{NA}\) のものだけを受け入れます。像ができるには少なくとも二つの次数が干渉しなければならないので、軸上の光では最も細かいピッチは \(\lambda/\mathrm{NA}\) です。

試す：照明を傾け、次に波長を短くして、最も細かいピッチが小さくなる様子を見てください。

0 次光が瞳の一方の端から入るように照明を傾けると、1 次光が反対の端から入れるようになり、完全な軸外し照明では限界は \(\lambda/(2\mathrm{NA})\) と半分になります。それより先は、短い波長しか助けになりません。193 nm のフッ化アルゴンの光で、レンズとウエハーの間を水で満たして NA 1.35 に達し、さらに 13.5 nm の極端紫外線へ進みます。極端紫外線はどんなガラスも通さないので、鏡で反射させます。""",
 [('Orders the lens accepts','レンズが受け入れる次数',r"\begin{aligned}&\sin\theta_m=\frac{m\lambda}{p}+s\\&|\sin\theta_m|\le\mathrm{NA}\end{aligned}"),
  ('Image on the wafer','ウエハー上の像',r"I(x)=\Bigl\langle\Bigl|\sum_{m\ \text{passed}}c_m\,e^{2\pi imx/p}\Bigr|^2\Bigr\rangle_{s}"),
  ('Strength of each order','各次数の強さ',r"\begin{aligned}c_0&=\tfrac12\\\ c_m&=\frac{\sin(\pi m/2)}{\pi m}\end{aligned}"),
  ('Finest pitch','最も細かいピッチ',r"p_{\min}=\frac{\lambda}{(1+\sigma)\mathrm{NA}}"),
  ('Half-pitch','ハーフピッチ',r"\tfrac p2=k_1\frac{\lambda}{\mathrm{NA}}")],
 r'For ArF immersion (\(\lambda=193\) nm, NA 1.35) on-axis light resolves pitches down to 143 nm; a dipole at \(\sigma=0.9\) reaches 75 nm, a half-pitch \(k_1\) of 0.26, near the practical floor of 0.25. At an 80 nm pitch on-axis light passes only the zeroth order and the image is a flat 0.25 of full brightness, while the dipole gives fringes from 0.03 to 0.67. EUV at NA 0.33 reaches 21.5 nm pitch with the same dipole, and high-NA EUV at 0.55 reaches 12.9 nm.',
 r'ArF 液浸（\(\lambda=193\) nm、NA 1.35）では、軸上の光は 143 nm までのピッチを解像し、\(\sigma=0.9\) の二重極照明では 75 nm、ハーフピッチの \(k_1\) で 0.26 に達します。実用上の下限 0.25 の近くです。ピッチ 80 nm では、軸上の光は 0 次光しか通さず、像は全明るさの 0.25 で平らになりますが、二重極照明では 0.03 から 0.67 までの縞ができます。NA 0.33 の EUV は同じ二重極で 21.5 nm のピッチに、NA 0.55 の高 NA EUV は 12.9 nm に達します。',
 r'The image is computed by Abbe’s method for a one-dimensional grating and a source sampled in one dimension, with an ideal lens and no polarization or resist chemistry; the resist profile is the dose-thresholded image with a small blur. Real processes print below these single-exposure limits by splitting patterns over several exposures and by optical proximity correction of the mask.',
 r'像は、1 次元の格子と 1 次元に標本化した光源について、アッベの方法で計算しています。レンズは理想的で、偏光やレジストの化学は含めていません。レジストの形は、露光量のしきい値で切った像に小さなぼかしを加えたものです。実際の工程は、パターンを何回かの露光に分けたり、マスクを光近接効果補正したりして、これらの単一露光の限界より細かく焼き付けます。',
 'Why does an image vanish when only the zeroth diffraction order passes through the lens?','0 次の回折光だけがレンズを通るとき、像が消えるのはなぜですか？',
 r'The zeroth order is a plane wave traveling straight down; on its own it gives a uniform intensity \(|c_0|^2\). Fringes come from the interference of two or more orders traveling at different angles, \(|c_0+c_1e^{2\pi ix/p}|^2\), so without a first order there is nothing to modulate the light and no pattern.',
 r'0 次光はまっすぐ下へ進む平面波で、それだけでは一様な強度 \(|c_0|^2\) しか与えません。縞は異なる角度で進む二つ以上の次数の干渉 \(|c_0+c_1e^{2\pi ix/p}|^2\) から生まれるので、1 次光がなければ光を変調するものがなく、パターンはできません。',
 [c('src','Light source','光源',0,2,1,0,[['ArF immersion','ArF 液浸'],['EUV','EUV'],['High-NA EUV','高 NA EUV']]),p('pitch',r'Pitch \(p\) (nm)',r'ピッチ \(p\)（nm）',10,200,1,80),c('illum','Illumination','照明',0,2,1,2,[['on-axis','軸上'],[r'partial \(\sigma=0.5\)',r'部分コヒーレント \(\sigma=0.5\)'],[r'dipole \(\sigma=0.9\)',r'二重極 \(\sigma=0.9\)']]),p('dose',r'Dose threshold','露光量のしきい値',0.05,1,0.01,0.3)])])
