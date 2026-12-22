

# Addition by hand: circuits (exec'd by build.py). All three labs are 2D: a circuit's behavior depends on its topology, not its shape.
add_expansion('circuits','Circuits: DC, AC and the RLC resonator','回路：直流・交流・RLC共振',r"""An electric circuit reduces Maxwell's field equations to a handful of numbers. When the wires are short compared with the wavelength of any signal in them, the field outside the components can be ignored, and each component is summarized by a relation between the voltage across it and the current through it: \(v=Ri\) for a resistor, \(i=C\,dv/dt\) for a capacitor, \(v=L\,di/dt\) for an inductor. Two laws then fix everything.

Kirchhoff's current law says that charge does not pile up at a junction, so the currents into every node sum to zero; Kirchhoff's voltage law says that the electric potential is single-valued, so the voltages round every closed loop sum to zero. For a network of resistors and batteries the laws give a linear system of equations, one for each unknown node voltage, whose matrix is the network's conductance matrix; solving it is linear algebra, and the solution conserves energy, the power delivered by the sources equaling the power dissipated as heat.

Capacitors and inductors bring derivatives into the equations, and a circuit with one of them obeys a first-order linear differential equation whose solutions relax exponentially with a time constant \(RC\) or \(L/R\). With both, the equation becomes second order, the circuit can oscillate, and when it is driven by an alternating source the steady state is most easily found with complex numbers: a sinusoid \(V\cos(\omega t+\varphi)\) is the real part of the phasor \(Ve^{i\varphi}e^{i\omega t}\), and each component becomes an impedance, \(R\), \(i\omega L\) or \(1/i\omega C\), that combines like a resistance.

The experiments solve a bridge network as a linear system, watch capacitors charge and currents rise through coils, and tune a series RLC circuit through resonance.""",r"""電気回路は、マクスウェルの場の方程式をわずかな数にまで縮めたものです。導線が中を伝わる信号の波長より十分短いとき、素子の外の場は無視でき、各素子はその両端の電圧と流れる電流の関係で表されます。抵抗では \(v=Ri\)、コンデンサーでは \(i=C\,dv/dt\)、インダクターでは \(v=L\,di/dt\) です。すると 2 つの法則ですべてが決まります。

キルヒホッフの電流則は、電荷が接続点にたまらないこと、つまり各節点に流れ込む電流の和が 0 であることを述べ、キルヒホッフの電圧則は、電位が一価であること、つまり閉じたループを一周する電圧の和が 0 であることを述べます。抵抗と電池の回路網では、これらの法則から未知の節点電圧ごとに 1 本の方程式からなる連立一次方程式が得られ、その行列が回路網のコンダクタンス行列です。それを解くのは線形代数で、解はエネルギーを保存し、電源が供給する電力は熱として消費される電力に等しくなります。

コンデンサーやインダクターがあると方程式に導関数が入り、どちらか 1 つを含む回路は 1 階の線形微分方程式に従い、その解は時定数 \(RC\) または \(L/R\) で指数関数的に落ち着きます。両方があると方程式は 2 階になって回路は振動でき、交流電源で駆動したときの定常状態は複素数で求めるのが最も簡単です。正弦波 \(V\cos(\omega t+\varphi)\) はフェーザー \(Ve^{i\varphi}e^{i\omega t}\) の実部で、各素子はインピーダンス \(R\)、\(i\omega L\)、\(1/i\omega C\) となり、抵抗のように組み合わさります。

ここでの実験では、ブリッジ回路網を連立一次方程式として解き、コンデンサーが充電され、コイルを流れる電流が立ち上がる様子を見て、直列 RLC 回路を共振を通して同調させます。""",'physics','Electromagnetism: charge, potential, current and Ohm\'s law; linear systems of equations; first- and second-order linear ordinary differential equations; complex numbers','電磁気学（電荷、電位、電流、オームの法則）、連立一次方程式、1 階と 2 階の線形常微分方程式、複素数','OpenStax · University Physics, Volume 2 (chapters 10, 14 and 15)','https://openstax.org/details/books/university-physics-volume-2',[
L('ckt-kirchhoff','1. Kirchhoff\'s laws: a bridge network as a linear system','1. キルヒホッフの法則：連立一次方程式としてのブリッジ回路',
 r"""Four resistors joined in a diamond with a battery across one diagonal and a fifth resistor across the other form a Wheatstone bridge, the simplest network that cannot be reduced by combining resistors in series and in parallel. It has to be solved properly.

Try: Drag the gold point on the curve to vary \(R_4\), and watch the bridge current pass through zero as the node voltages cross.

Choose one node as ground, \(V=0\); the battery fixes a second node at \(V_A\). The two remaining node voltages \(V_B\) and \(V_C\) are unknown, and Kirchhoff's current law at each of them, with Ohm's law \(I=(V_p-V_q)/R\) for every resistor, gives one linear equation: the current leaving \(B\) through \(R_1\), \(R_3\) and \(R_5\) must sum to zero.

Collected, the equations read \(G\mathbf v=\mathbf b\), where the conductance matrix \(G\) has the total conductance at each node on its diagonal and minus the conductance joining two nodes off it. \(G\) is symmetric and, once one node is grounded, positive definite, so the solution always exists and is unique. The same recipe, nodal analysis, is what circuit simulators run on networks of millions of elements. Kirchhoff's voltage law is then automatic, because every branch voltage is a difference of node potentials.

The bridge current \(I_5\) vanishes exactly when \(V_B=V_C\), which happens when \(R_1/R_3=R_2/R_4\): the classic way to measure an unknown resistance against three known ones, by adjusting one until a sensitive meter across the bridge reads zero. At balance the measurement does not depend on the battery voltage or on the meter's own resistance.""",
 r"""4 つの抵抗をひし形につなぎ、一方の対角線に電池を、もう一方の対角線に 5 つめの抵抗を入れると、ホイートストンブリッジになります。直列と並列の合成だけでは簡単にできない最も単純な回路網で、きちんと解く必要があります。

試す：曲線上の金色の点をドラッグして \(R_4\) を変え、節点電圧が交差するとき橋の電流が 0 を通る様子を見てください。

1 つの節点を接地して \(V=0\) とし、電池が 2 つめの節点を \(V_A\) に固定します。残る 2 つの節点電圧 \(V_B\) と \(V_C\) が未知数で、それぞれの節点でのキルヒホッフの電流則に、各抵抗のオームの法則 \(I=(V_p-V_q)/R\) を合わせると、1 本の一次方程式が得られます。\(B\) から \(R_1\)、\(R_3\)、\(R_5\) を通って出ていく電流の和は 0 でなければなりません。

方程式をまとめると \(G\mathbf v=\mathbf b\) となり、コンダクタンス行列 \(G\) の対角には各節点の全コンダクタンスが、非対角には 2 つの節点をつなぐコンダクタンスにマイナスをつけたものが並びます。\(G\) は対称で、1 つの節点を接地すれば正定値なので、解は必ず存在してただ 1 つです。この節点解析という同じ手順を、回路シミュレーターは数百万個の素子からなる回路網で実行しています。キルヒホッフの電圧則は自動的に成り立ちます。どの枝の電圧も節点の電位の差だからです。

橋の電流 \(I_5\) がちょうど 0 になるのは \(V_B=V_C\) のときで、それは \(R_1/R_3=R_2/R_4\) のときです。これが、橋に渡した感度のよい計器が 0 を示すまで 1 つの抵抗を調節して、3 つの既知の抵抗と比べて未知の抵抗を測る古典的な方法です。平衡では、測定は電池の電圧にも計器自身の抵抗にもよりません。""",
 [('Node equations','節点方程式',r"\begin{aligned}&\begin{pmatrix}\tfrac1{R_1}+\tfrac1{R_3}+\tfrac1{R_5}&-\tfrac1{R_5}\\-\tfrac1{R_5}&\tfrac1{R_2}+\tfrac1{R_4}+\tfrac1{R_5}\end{pmatrix}\begin{pmatrix}V_B\\V_C\end{pmatrix}\\&\quad=\begin{pmatrix}V_A/R_1\\V_A/R_2\end{pmatrix}\end{aligned}"),
  ('Balanced bridge','ブリッジの平衡',r"\begin{aligned}&I_5=\frac{V_B-V_C}{R_5}=0\\&\quad\iff\frac{R_1}{R_3}=\frac{R_2}{R_4}\end{aligned}")],
 r"With \(V_A=9\ \mathrm V\), \(R_1=100\), \(R_2=220\), \(R_3=330\), \(R_4=470\) and \(R_5=150\ \Omega\), the system gives \(V_B=6.749\ \mathrm V\) and \(V_C=6.439\ \mathrm V\), so \(I_5=0.309/150=2.06\ \mathrm{mA}\) flows from \(B\) to \(C\). The battery supplies \(34.2\ \mathrm{mA}\), the network acts as \(263.5\ \Omega\), and \(9\times0.0342=0.307\ \mathrm W\) equals the sum of \(I^2R\) over the five resistors. Balance needs \(R_4=220\times330/100=726\ \Omega\).",
 r"\(V_A=9\ \mathrm V\)、\(R_1=100\)、\(R_2=220\)、\(R_3=330\)、\(R_4=470\)、\(R_5=150\ \Omega\) では、連立方程式から \(V_B=6.749\ \mathrm V\)、\(V_C=6.439\ \mathrm V\) が得られ、\(I_5=0.309/150=2.06\ \mathrm{mA}\) が \(B\) から \(C\) へ流れます。電池は \(34.2\ \mathrm{mA}\) を供給し、回路網は \(263.5\ \Omega\) としてはたらき、\(9\times0.0342=0.307\ \mathrm W\) は 5 つの抵抗での \(I^2R\) の和に等しくなります。平衡には \(R_4=220\times330/100=726\ \Omega\) が必要です。",
 r"The battery and wires are ideal: no internal resistance, no resistance in the connecting wires. A real battery's internal resistance adds to the source branch and changes every current, but not the balance condition. Resistors are taken as exact; real ones carry tolerances of 1% or 5% and warm up as they dissipate power.",
 r"電池と導線は理想的なものとしています。電池の内部抵抗も導線の抵抗もありません。実際の電池の内部抵抗は電源の枝に加わってすべての電流を変えますが、平衡条件は変えません。抵抗は正確な値としています。実際の抵抗には 1% や 5% の誤差があり、電力を消費すると温まります。",
 'Why does the balance condition not depend on the battery voltage?','平衡条件が電池の電圧によらないのはなぜですか？',
 r"Every node voltage is proportional to the battery voltage, because the equations are linear. At balance \(V_B=V_C\), and scaling both by the same factor keeps them equal, so the condition \(R_1/R_3=R_2/R_4\) involves only resistances.",
 r"方程式が線形なので、どの節点電圧も電池の電圧に比例します。平衡では \(V_B=V_C\) で、両方を同じ倍率で変えても等しいままなので、条件 \(R_1/R_3=R_2/R_4\) には抵抗しか現れません。",
 [p('V',r'Battery voltage \(V_A\) (V)',r'電池の電圧 \(V_A\)（V）',1,12,0.5,9),p('R1',r'\(R_1\) (Ω)',r'\(R_1\)（Ω）',10,1000,10,100),p('R2',r'\(R_2\) (Ω)',r'\(R_2\)（Ω）',10,1000,10,220),p('R3',r'\(R_3\) (Ω)',r'\(R_3\)（Ω）',10,1000,10,330),p('R4',r'\(R_4\) (Ω)',r'\(R_4\)（Ω）',10,1000,1,470),p('R5',r'Bridge resistor \(R_5\) (Ω)',r'橋の抵抗 \(R_5\)（Ω）',10,1000,10,150)]),
L('ckt-transients','2. RC and RL transients: charging curves and the time constant','2. RC と RL の過渡現象：充電曲線と時定数',
 r"""Close a switch that connects a battery \(V\) to a resistor \(R\) and an uncharged capacitor \(C\) in series. At the first instant the capacitor has no charge and so no voltage, and the whole battery voltage drives a current \(V/R\) through the resistor. As charge \(q\) builds up on the plates the capacitor's voltage \(q/C\) rises and opposes the battery, the current falls, and the charging slows.

Try: Choose a circuit, drag the gold point along the curve, and press Play to throw the switch and watch the plates charge.

Kirchhoff's voltage law round the loop, \(V=Ri+q/C\) with \(i=dq/dt\), is the first-order linear equation \(RC\,dv_C/dt=V-v_C\), whose solution is \(v_C=V(1-e^{-t/RC})\). The product \(\tau=RC\) has the dimensions of time: after one \(\tau\) the capacitor has covered \(63.2\%\) of the way, after five \(99.3\%\), and the tangent to the curve at \(t=0\) would reach the final voltage at exactly \(t=\tau\). Discharging through the resistor runs the same exponential downhill, \(v_C=Ve^{-t/\tau}\), halving every \(\tau\ln2\).

An inductor is the mirror image: its voltage \(L\,di/dt\) opposes any change in current, so when a coil and resistor are switched onto a battery the current climbs as \(i=\tfrac VR(1-e^{-Rt/L})\) with \(\tau=L/R\), while the voltage across the coil starts at \(V\) and decays. The energy bookkeeping holds a surprise. The battery pushes charge \(CV\) through a potential \(V\) and so delivers \(CV^2\), but the capacitor ends up holding only \(\tfrac12CV^2\): the other half is always dissipated in the resistor, whether \(R\) is large or small.""",
 r"""電池 \(V\) を、抵抗 \(R\) と充電されていないコンデンサー \(C\) の直列につなぐスイッチを閉じます。最初の瞬間、コンデンサーには電荷がなく電圧もないので、電池の電圧がまるごと抵抗に \(V/R\) の電流を流します。極板に電荷 \(q\) がたまるにつれて、コンデンサーの電圧 \(q/C\) が上がって電池に逆らい、電流が減り、充電は遅くなります。

試す：回路を選び、金色の点を曲線に沿ってドラッグし、再生してスイッチを入れ、極板が充電される様子を見てください。

ループに沿ったキルヒホッフの電圧則 \(V=Ri+q/C\)（\(i=dq/dt\)）は 1 階の線形方程式 \(RC\,dv_C/dt=V-v_C\) で、その解は \(v_C=V(1-e^{-t/RC})\) です。積 \(\tau=RC\) は時間の次元をもちます。\(\tau\) の後にはコンデンサーは道のりの \(63.2\%\) を、\(5\tau\) の後には \(99.3\%\) を進み、\(t=0\) での曲線の接線はちょうど \(t=\tau\) で最終の電圧に届きます。抵抗を通した放電は同じ指数関数を下っていき、\(v_C=Ve^{-t/\tau}\) で、\(\tau\ln2\) ごとに半分になります。

インダクターはその鏡像です。その電圧 \(L\,di/dt\) は電流のどんな変化にも逆らうので、コイルと抵抗を電池につなぐと、電流は \(\tau=L/R\) として \(i=\tfrac VR(1-e^{-Rt/L})\) のように上がり、コイルの電圧は \(V\) から始まって減衰します。エネルギーの収支には驚きがあります。電池は電荷 \(CV\) を電位 \(V\) を通して押し出すので \(CV^2\) を供給しますが、コンデンサーに残るのは \(\tfrac12CV^2\) だけです。残りの半分は、\(R\) が大きくても小さくても、必ず抵抗で失われます。""",
 [('Charging capacitor','コンデンサーの充電',r"\begin{aligned}&RC\frac{dv_C}{dt}+v_C=V\\&\quad\Rightarrow\ v_C=V\big(1-e^{-t/RC}\big)\end{aligned}"),
  ('Current in a coil','コイルの電流',r"\begin{aligned}&L\frac{di}{dt}+Ri=V\\&\quad\Rightarrow\ i=\frac VR\big(1-e^{-Rt/L}\big)\end{aligned}"),
  ('Energy lost as heat','熱として失われるエネルギー',r"\int_0^\infty i^2R\,dt=\tfrac12CV^2")],
 r"With \(R=1\ \mathrm{k\Omega}\) and \(C=100\ \mu\mathrm F\), \(\tau=0.1\ \mathrm s\). Charged from \(9\ \mathrm V\), the capacitor reaches \(9(1-e^{-1})=5.69\ \mathrm V\) at \(0.1\ \mathrm s\) and stores \(\tfrac12CV^2=4.05\ \mathrm{mJ}\) at the end, while another \(4.05\ \mathrm{mJ}\) has heated the resistor. A \(200\ \mathrm{mH}\) coil with the same resistor has \(\tau=L/R=0.2\ \mathrm{ms}\), five hundred times faster.",
 r"\(R=1\ \mathrm{k\Omega}\)、\(C=100\ \mu\mathrm F\) では \(\tau=0.1\ \mathrm s\) です。\(9\ \mathrm V\) から充電すると、コンデンサーは \(0.1\ \mathrm s\) で \(9(1-e^{-1})=5.69\ \mathrm V\) に達し、最後には \(\tfrac12CV^2=4.05\ \mathrm{mJ}\) を蓄え、別の \(4.05\ \mathrm{mJ}\) が抵抗を温めています。同じ抵抗と \(200\ \mathrm{mH}\) のコイルでは \(\tau=L/R=0.2\ \mathrm{ms}\) で、500 倍速くなります。",
 r"The components are ideal: the capacitor has no leakage, the coil no resistance of its own, and the switch acts instantly. A real coil's winding resistance adds to \(R\), and a real switch interrupting an inductor sparks, because the current cannot stop instantly.",
 r"素子は理想的なものとしています。コンデンサーには漏れがなく、コイル自身には抵抗がなく、スイッチは瞬時にはたらきます。実際のコイルの巻線抵抗は \(R\) に加わり、インダクターの電流を切る実際のスイッチには火花が飛びます。電流は瞬時には止まれないからです。",
 'Why is half the energy always lost when a capacitor is charged from a battery through a resistor?','電池から抵抗を通してコンデンサーを充電すると、いつもエネルギーの半分が失われるのはなぜですか？',
 r"The heat is \(\int_0^\infty i^2R\,dt\) with \(i=\tfrac VRe^{-t/RC}\), which is \(\tfrac{V^2}{R}\cdot\tfrac{RC}{2}=\tfrac12CV^2\): a smaller \(R\) gives a larger current for a shorter time, and \(R\) cancels. Only charging through a gradually rising voltage avoids the loss.",
 r"熱は \(i=\tfrac VRe^{-t/RC}\) として \(\int_0^\infty i^2R\,dt\) で、これは \(\tfrac{V^2}{R}\cdot\tfrac{RC}{2}=\tfrac12CV^2\) です。\(R\) が小さいと電流は大きく時間は短くなり、\(R\) は打ち消し合います。損失を避けられるのは、少しずつ上がる電圧で充電するときだけです。",
 [c('mode','Circuit','回路',0,2,1,0,[['RC: charging','RC：充電'],['RC: discharging','RC：放電'],['RL: current rise','RL：電流の立ち上がり']]),p('R',r'Resistance \(R\) (Ω)',r'抵抗 \(R\)（Ω）',100,10000,100,1000),p('C',r'Capacitance \(C\) (µF)',r'静電容量 \(C\)（µF）',1,1000,1,100),p('Lh',r'Inductance \(L\) (mH)',r'インダクタンス \(L\)（mH）',10,1000,10,200),p('V',r'Battery voltage \(V\) (V)',r'電池の電圧 \(V\)（V）',1,12,0.5,9),p('t',r'Time \(t/\tau\)',r'時刻 \(t/\tau\)',0,5,0.01,1)]),
L('ckt-rlc-resonance','3. RLC resonance: phasors, impedance and the Q factor','3. RLC 共振：フェーザー、インピーダンス、Q 値',
 r"""Drive a resistor, an inductor and a capacitor in series with a sinusoidal source \(V\cos\omega t\). After any switching transient has died away the current is sinusoidal at the same frequency, and the algebra becomes simple if every sinusoid is written as the real part of a rotating complex number, a phasor.

Try: Drag the gold point along the resonance curve to tune, and press Play to turn the phasors.

Differentiation becomes multiplication by \(i\omega\), so the inductor behaves as an impedance \(i\omega L\) and the capacitor as \(1/i\omega C\), and the series circuit has \(Z=R+i(\omega L-1/\omega C)\). The current amplitude is \(V/|Z|\) and the voltage leads the current by \(\varphi=\arctan((\omega L-1/\omega C)/R)\). In the phasor diagram the current is the reference, the resistor's voltage lies along it, the inductor's points a quarter turn ahead and the capacitor's a quarter turn behind.

The two reactive voltages oppose each other, and at the resonant frequency \(\omega_0=1/\sqrt{LC}\) they cancel exactly: \(Z=R\), the current reaches its largest value \(V/R\), and it is in phase with the source. Yet the voltages across \(L\) and \(C\) separately are then \(Q\) times the source voltage, where \(Q=\omega_0L/R=\tfrac1R\sqrt{L/C}\) is the quality factor.

\(Q\) also sets the sharpness of the resonance: the current falls to \(1/\sqrt2\) of its peak, and the power to half, at frequencies \(f_0/Q\) apart, and \(Q\) equals \(2\pi\) times the energy stored divided by the energy lost per cycle. This is the circuit that tunes a radio, filters a signal, and in mechanical form describes everything from a pendulum to a bridge in the wind.""",
 r"""抵抗、インダクター、コンデンサーを直列にし、正弦波の電源 \(V\cos\omega t\) で駆動します。切り替えの過渡現象が消えたあと、電流は同じ周波数の正弦波になり、すべての正弦波を回転する複素数、つまりフェーザーの実部として書くと計算が簡単になります。

試す：共振曲線に沿って金色の点をドラッグして同調させ、再生してフェーザーを回してください。

微分は \(i\omega\) を掛けることになるので、インダクターはインピーダンス \(i\omega L\)、コンデンサーは \(1/i\omega C\) としてふるまい、直列回路では \(Z=R+i(\omega L-1/\omega C)\) です。電流の振幅は \(V/|Z|\) で、電圧は電流より \(\varphi=\arctan((\omega L-1/\omega C)/R)\) だけ進みます。フェーザー図では電流を基準にとると、抵抗の電圧はそれに沿い、インダクターの電圧は 4 分の 1 回転進み、コンデンサーの電圧は 4 分の 1 回転遅れます。

2 つのリアクタンスの電圧は互いに逆向きで、共振周波数 \(\omega_0=1/\sqrt{LC}\) でちょうど打ち消し合います。\(Z=R\) となり、電流は最大値 \(V/R\) に達し、電源と同位相になります。それでも \(L\) と \(C\) それぞれの電圧は電源電圧の \(Q\) 倍になります。\(Q=\omega_0L/R=\tfrac1R\sqrt{L/C}\) は Q 値です。

\(Q\) は共振の鋭さも決めます。電流がピークの \(1/\sqrt2\) に、電力が半分に下がる周波数は \(f_0/Q\) だけ離れており、\(Q\) は蓄えたエネルギーを 1 周期あたりに失うエネルギーで割ったものの \(2\pi\) 倍に等しくなります。これはラジオを同調させ、信号をふるい分ける回路で、力学の形では振り子から風に揺れる橋までを表します。""",
 [('Impedance','インピーダンス',r"Z=R+i\Big(\omega L-\frac1{\omega C}\Big)"),
  ('Current amplitude','電流の振幅',r"I=\frac{V}{|Z|}"),
  ('Phase angle','位相角',r"\tan\varphi=\frac{\omega L-1/\omega C}{R}"),
  ('Resonant frequency','共振周波数',r"f_0=\frac1{2\pi\sqrt{LC}}"),
  ('Quality factor','Q 値',r"Q=\frac1R\sqrt{\frac LC}=\frac{f_0}{\Delta f}")],
 r"With \(R=20\ \Omega\), \(L=50\ \mathrm{mH}\) and \(C=2\ \mu\mathrm F\): \(f_0=1/(2\pi\sqrt{10^{-7}})=503.3\ \mathrm{Hz}\), \(Q=\sqrt{0.05/(2\times10^{-6})}/20=7.91\) and the half-power bandwidth is \(503.3/7.91=63.7\ \mathrm{Hz}\). At resonance a \(10\ \mathrm V\) source drives \(0.5\ \mathrm A\), and the coil and the capacitor each carry \(79.1\ \mathrm V\), equal and opposite.",
 r"\(R=20\ \Omega\)、\(L=50\ \mathrm{mH}\)、\(C=2\ \mu\mathrm F\) では、\(f_0=1/(2\pi\sqrt{10^{-7}})=503.3\ \mathrm{Hz}\)、\(Q=\sqrt{0.05/(2\times10^{-6})}/20=7.91\) で、半値幅は \(503.3/7.91=63.7\ \mathrm{Hz}\) です。共振では \(10\ \mathrm V\) の電源が \(0.5\ \mathrm A\) を流し、コイルとコンデンサーにはそれぞれ大きさ等しく逆向きの \(79.1\ \mathrm V\) がかかります。",
 r"The phasor method gives the steady state only; the transient that follows switching on decays with time constant \(2L/R\) and is not shown. Amplitudes, not rms values, are quoted. The relation \(\Delta f=f_0/Q\) for the half-power points is exact for the series circuit, and the peak of the current curve is exactly at \(f_0\); the peaks of \(V_C\) and \(V_L\) lie slightly below and above it.",
 r"フェーザー法が与えるのは定常状態だけです。電源を入れたあとの過渡現象は時定数 \(2L/R\) で減衰し、ここでは示していません。示しているのは実効値ではなく振幅です。半値点についての関係 \(\Delta f=f_0/Q\) は直列回路では厳密で、電流の曲線のピークはちょうど \(f_0\) にあります。\(V_C\) と \(V_L\) のピークは、それぞれ少し下と上にずれます。",
 'At resonance the coil carries 79 V from a 10 V source. Where does the extra voltage come from?','共振では、10 V の電源からコイルに 79 V がかかります。余分な電圧はどこから来るのですか？',
 r"From energy stored over many cycles. The coil and capacitor pass energy back and forth, and their voltages cancel in the loop, so the source only replaces what \(R\) dissipates. With \(Q=7.9\) the stored energy is large compared with the loss per cycle, and the reactive voltages are \(Q\) times the source.",
 r"多くの周期にわたって蓄えたエネルギーから来ます。コイルとコンデンサーはエネルギーをやり取りし、その電圧はループの中で打ち消し合うので、電源は \(R\) が消費する分を補うだけです。\(Q=7.9\) では蓄えたエネルギーが 1 周期あたりの損失に比べて大きく、リアクタンスの電圧は電源の \(Q\) 倍になります。",
 [p('R',r'Resistance \(R\) (Ω)',r'抵抗 \(R\)（Ω）',1,200,1,20),p('Lh',r'Inductance \(L\) (mH)',r'インダクタンス \(L\)（mH）',1,100,1,50),p('C',r'Capacitance \(C\) (µF)',r'静電容量 \(C\)（µF）',0.1,10,0.1,2),p('u',r'Drive frequency \(f/f_0\)',r'駆動周波数 \(f/f_0\)',0.2,3,0.01,1.1)])])
