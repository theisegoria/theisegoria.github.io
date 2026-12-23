# Addition by hand: neuron biophysics (exec'd by build.py). Lab 3 is 3D.
add_expansion('neuron-biophysics','Neuron biophysics: the electricity of a nerve cell','神経の生物物理：神経細胞の電気',r"""A neuron is a battery, a leaky cable and a switch. The battery is made by ion pumps, which keep potassium concentrated inside the cell and sodium outside; each gradient pulls on the membrane voltage towards its own equilibrium, and the membrane settles where the pulls balance, weighted by how freely each ion can cross.

The switch is the voltage-gated sodium channel, which opens when the membrane depolarizes and so depolarizes it further, until it shuts itself and the potassium channels pull the voltage back down: the action potential that Hodgkin and Huxley captured in four differential equations in 1952. The cable is the dendrite and the axon, along which charge spreads and leaks away.

These experiments compute resting potentials from ion concentrations, fire action potentials in the Hodgkin–Huxley model, and follow a steady signal as it fades along a dendrite.""",r"""ニューロンは、電池であり、漏れのあるケーブルであり、スイッチでもあります。電池を作るのはイオンポンプで、カリウムを細胞の内側に、ナトリウムを外側に濃縮しておきます。それぞれの濃度勾配は膜電位を自分の平衡値へと引き寄せ、膜は各イオンがどれだけ自由に膜を通れるかで重みをつけた引き合いの釣り合う点に落ち着きます。

スイッチは電位依存性ナトリウムチャネルで、膜が脱分極すると開いてさらに脱分極させ、やがて自分で閉じ、カリウムチャネルが電圧を引き戻します。これが、ホジキンとハクスリーが 1952 年に四つの微分方程式で捉えた活動電位です。ケーブルは樹状突起と軸索で、電荷はそれに沿って広がりながら漏れていきます。

ここでの実験では、イオン濃度から静止電位を計算し、ホジキン・ハクスリー・モデルで活動電位を発火させ、樹状突起に沿って弱まっていく一定の信号を追います。""",'physics','Electric circuits (resistors, capacitors), logarithms and exponentials, ordinary differential equations','電気回路（抵抗、コンデンサ）、対数と指数関数、常微分方程式','A. L. Hodgkin and A. F. Huxley · A quantitative description of membrane current and its application to conduction and excitation in nerve, Journal of Physiology 117, 500–544 (1952)','https://pmc.ncbi.nlm.nih.gov/articles/PMC1392413/',[
L('nernst-ghk','1. Resting potential: Nernst and Goldman–Hodgkin–Katz','1. 静止電位：ネルンストとゴールドマン・ホジキン・カッツ',
 r"""A membrane permeable to one ion only charges up until the electrical force on that ion balances its tendency to diffuse down its concentration gradient. The balancing voltage is the Nernst potential, \(E=\frac{RT}{zF}\ln\frac{[\text{out}]}{[\text{in}]}\): about \(-89\) mV for potassium in a mammalian neuron and \(+67\) mV for sodium.

Try: Drag the gold bar to change the sodium permeability, or the handle on the right to change external potassium.

A real membrane leaks several ions at once, and the Goldman–Hodgkin–Katz equation averages them by permeability. At rest potassium dominates and the cell sits near \(-70\) mV; at the peak of an action potential sodium permeability exceeds potassium’s and the voltage swings towards \(E_{\rm Na}\).""",
 r"""一種類のイオンだけを通す膜は、そのイオンにはたらく電気的な力が濃度勾配に沿って拡散しようとする傾向と釣り合うまで帯電します。釣り合う電圧がネルンスト電位 \(E=\frac{RT}{zF}\ln\frac{[\text{外}]}{[\text{内}]}\) で、哺乳類のニューロンではカリウムが約 \(-89\) mV、ナトリウムが \(+67\) mV です。

試す：金色の棒をドラッグしてナトリウムの透過性を、右の図の点をドラッグして外液のカリウム濃度を変えてください。

実際の膜は何種類ものイオンを同時に漏らし、ゴールドマン・ホジキン・カッツの式はそれらを透過性で平均します。静止時にはカリウムが支配的で、細胞は \(-70\) mV 付近にあります。活動電位の頂点ではナトリウムの透過性がカリウムを上回り、電圧は \(E_{\rm Na}\) の側へ振れます。""",
 [('Nernst potential','ネルンスト電位',r"E_{\rm ion}=\frac{RT}{zF}\ln\frac{[\text{ion}]_o}{[\text{ion}]_i}"),
  ('Goldman–Hodgkin–Katz equation','ゴールドマン・ホジキン・カッツの式',r"V_m=\frac{RT}{F}\ln\frac{P_{\rm K}[{\rm K}^+]_o+P_{\rm Na}[{\rm Na}^+]_o+P_{\rm Cl}[{\rm Cl}^-]_i}{P_{\rm K}[{\rm K}^+]_i+P_{\rm Na}[{\rm Na}^+]_i+P_{\rm Cl}[{\rm Cl}^-]_o}"),
  ('Values at body temperature','体温での値',r"\begin{aligned}\frac{RT}{F}\Big|_{37^\circ{\rm C}}&=26.7\ {\rm mV}\\\frac{RT}{F}\ln10&=61.5\ {\rm mV}\end{aligned}")],
 r'With \([{\rm K}^+]_o=5\) mM and \([{\rm K}^+]_i=140\) mM at 37 °C, \(E_{\rm K}=26.73\ln(5/140)=-89.1\) mV; sodium at 145 mM outside and 12 mM inside gives \(E_{\rm Na}=+66.6\) mV. With permeabilities \(1:0.04:0.45\) for K, Na and Cl, the GHK equation gives a resting potential of \(-69.8\) mV. Doubling external potassium to 10 mM moves \(E_{\rm K}\) by 18.5 mV to \(-70.5\) mV, but the resting potential by only 8.2 mV, to \(-61.6\) mV. Making sodium 20 times more permeable than potassium, as at the peak of a spike, brings the membrane to \(+51.1\) mV.',
 r'37 °C で \([{\rm K}^+]_o=5\) mM、\([{\rm K}^+]_i=140\) mM のとき、\(E_{\rm K}=26.73\ln(5/140)=-89.1\) mV です。ナトリウムが外 145 mM、内 12 mM なら \(E_{\rm Na}=+66.6\) mV です。K、Na、Cl の透過性を \(1:0.04:0.45\) とすると、GHK の式から静止電位は \(-69.8\) mV になります。外液のカリウムを 10 mM に倍増すると \(E_{\rm K}\) は 18.5 mV 動いて \(-70.5\) mV になりますが、静止電位は 8.2 mV しか動かず \(-61.6\) mV です。スパイクの頂点のようにナトリウムをカリウムの 20 倍通しやすくすると、膜は \(+51.1\) mV になります。',
 r'GHK assumes independent ions crossing a uniform field and ignores the electrogenic sodium–potassium pump, which adds a few millivolts of hyperpolarization. Chloride often sits near equilibrium, and its internal concentration varies between cell types and during development. Only a tiny fraction of the ions need to cross to charge the membrane, so the bulk concentrations hardly change during a spike.',
 r'GHK は、一様な電場の中をイオンが独立に横切ることを仮定し、数ミリボルトの過分極を加える起電性のナトリウム・カリウムポンプを無視しています。塩化物イオンは平衡近くにあることが多く、その内液濃度は細胞の種類や発達の段階で変わります。膜を帯電させるのに必要なイオンはごくわずかなので、スパイクの間に全体の濃度はほとんど変わりません。',
 'Why does high blood potassium endanger the heart?','血中のカリウムが高いと心臓が危険になるのはなぜですか？',
 r'Resting potentials are set mostly by \(E_{\rm K}=\frac{RT}{F}\ln([{\rm K}^+]_o/[{\rm K}^+]_i)\), so raising \([{\rm K}^+]_o\) depolarizes every cell. Partial depolarization inactivates sodium channels, which slows conduction and can block it altogether, so the heart’s electrical rhythm fails.',
 r'静止電位はおもに \(E_{\rm K}=\frac{RT}{F}\ln([{\rm K}^+]_o/[{\rm K}^+]_i)\) で決まるので、\([{\rm K}^+]_o\) が上がるとすべての細胞が脱分極します。部分的な脱分極はナトリウムチャネルを不活性化し、伝導を遅くし、完全に止めてしまうこともあるので、心臓の電気的なリズムが破綻します。',
 [p('ko',r'External \([\mathrm K^+]_o\) (mM)',r'外液の \([\mathrm K^+]_o\)（mM）',1,20,0.5,5),p('nao',r'External \([\mathrm{Na}^+]_o\) (mM)',r'外液の \([\mathrm{Na}^+]_o\)（mM）',50,200,5,145),p('lp',r'\(\log_{10}(P_{\mathrm{Na}}/P_{\mathrm K})\)',r'\(\log_{10}(P_{\mathrm{Na}}/P_{\mathrm K})\)',-3,1.5,0.05,-1.4),p('temp','Temperature (°C)','温度（°C）',6,40,1,37)]),
L('hodgkin-huxley','2. The action potential: Hodgkin–Huxley','2. 活動電位：ホジキン・ハクスリー',
 r"""Hodgkin and Huxley treated the squid giant axon membrane as a capacitor in parallel with three conductances. The sodium conductance is \(\bar g_{\rm Na}m^3h\): three fast activation gates \(m\) and one slow inactivation gate \(h\). The potassium conductance is \(\bar g_{\rm K}n^4\) with four slow gates \(n\).

Try: Fire one pulse, then a second, and find how close together two spikes can be.

Each gate relaxes towards a voltage-dependent value at a voltage-dependent rate. A small depolarization opens a few \(m\) gates, the inward sodium current depolarizes the membrane further, and the loop runs away into a spike; \(h\) then closes and \(n\) opens and the voltage falls below rest.""",
 r"""ホジキンとハクスリーは、イカの巨大軸索の膜を、コンデンサと三つのコンダクタンスの並列回路として扱いました。ナトリウムのコンダクタンスは \(\bar g_{\rm Na}m^3h\) で、三つの速い活性化ゲート \(m\) と一つの遅い不活性化ゲート \(h\) からなります。カリウムのコンダクタンスは \(\bar g_{\rm K}n^4\) で、四つの遅いゲート \(n\) からなります。

試す：パルスを一つ、さらにもう一つ与えて、二つのスパイクがどこまで近づけるかを調べてください。

各ゲートは、電圧で決まる値へ、電圧で決まる速さで近づきます。小さな脱分極でいくつかの \(m\) ゲートが開くと、内向きのナトリウム電流が膜をさらに脱分極させ、このループが暴走してスパイクになります。続いて \(h\) が閉じ \(n\) が開き、電圧は静止値より下がります。""",
 [('Membrane current','膜の電流',r"\begin{aligned}C\frac{dV}{dt}={}&I_{\rm stim}-\bar g_{\rm Na}m^3h(V-E_{\rm Na})\\&{}-\bar g_{\rm K}n^4(V-E_{\rm K})\\&{}-g_L(V-E_L)\end{aligned}"),
  ('Gates','ゲート',r"\begin{aligned}\frac{dx}{dt}={}&\phi\,[\alpha_x(V)(1-x)-\beta_x(V)\,x],\\&\ x\in\{m,h,n\}\end{aligned}"),
  ('Temperature factor','温度の係数',r"\phi=3^{(T-6.3)/10}")],
 r'With the original parameters (\(\bar g_{\rm Na}=120\), \(\bar g_{\rm K}=36\), \(g_L=0.3\) mS/cm², \(C=1\) µF/cm², \(E_{\rm Na}=50\), \(E_{\rm K}=-77\) mV) and the membrane at rest at \(-65\) mV, where \(m=0.053\), \(h=0.596\), \(n=0.318\), a 1 ms pulse fires a spike only if it is stronger than 6.91 µA/cm² at 6.3 °C. A 10 µA/cm² pulse produces a spike peaking at \(+39\) mV. A second identical pulse 12 ms later fails, because \(h\) has not recovered; 15 ms later it fires again. Warming the axon to 18.5 °C speeds every gate by \(\phi=3.82\) and raises the threshold to 8.9 µA/cm².',
 r'元のパラメータ（\(\bar g_{\rm Na}=120\)、\(\bar g_{\rm K}=36\)、\(g_L=0.3\) mS/cm²、\(C=1\) µF/cm²、\(E_{\rm Na}=50\)、\(E_{\rm K}=-77\) mV）で、膜が \(-65\) mV で静止していて \(m=0.053\)、\(h=0.596\)、\(n=0.318\) のとき、6.3 °C では 1 ms のパルスは 6.91 µA/cm² より強いときだけスパイクを発火させます。10 µA/cm² のパルスで、頂点が \(+39\) mV のスパイクができます。12 ms 後の同じ 2 回目のパルスは、\(h\) が回復していないので失敗し、15 ms 後なら再び発火します。軸索を 18.5 °C に温めるとすべてのゲートが \(\phi=3.82\) 倍速くなり、しきい値は 8.9 µA/cm² に上がります。',
 r'The model is the squid axon at a temperature near 6 °C; mammalian neurons carry many more channel types and fire faster spikes. Voltages use the modern convention with rest near \(-65\) mV, shifted from the 1952 paper, which measured from rest with the opposite sign. The threshold quoted is for a 1 ms pulse; it depends on the pulse duration.',
 r'モデルは 6 °C 付近のイカの軸索です。哺乳類のニューロンにはずっと多くの種類のチャネルがあり、より速いスパイクを出します。電圧は静止値を \(-65\) mV 付近とする現代の慣習で、静止値から逆符号で測った 1952 年の論文の値をずらしています。示したしきい値は 1 ms のパルスについてのもので、パルスの長さによって変わります。',
 'Why can the membrane not fire a second spike immediately after the first?','膜が最初のスパイクのすぐあとに 2 回目のスパイクを発火できないのはなぜですか？',
 r'During the spike the inactivation gate \(h\) closes and the potassium gate \(n\) opens. Until \(h\) reopens, few sodium channels are available, and while \(n\) stays high an outward potassium current opposes any depolarization. Both gates are slow, so for several milliseconds no stimulus can fire (absolute refractoriness) and then only a larger one can (relative refractoriness).',
 r'スパイクの間に、不活性化ゲート \(h\) は閉じ、カリウムのゲート \(n\) は開きます。\(h\) が再び開くまでは使えるナトリウムチャネルが少なく、\(n\) が高いあいだは外向きのカリウム電流がどんな脱分極にも逆らいます。どちらのゲートも遅いので、数ミリ秒の間はどんな刺激でも発火できず（絶対不応期）、その後しばらくはより大きな刺激でなければ発火できません（相対不応期）。',
 [p('amp',r'First pulse (\(\mu\mathrm{A/cm^2}\))',r'1 回目のパルス（\(\mu\mathrm{A/cm^2}\)）',0,40,0.5,10),p('amp2',r'Second pulse (\(\mu\mathrm{A/cm^2}\))',r'2 回目のパルス（\(\mu\mathrm{A/cm^2}\)）',0,40,0.5,10),p('delay','Delay between pulses (ms)','パルスの間隔（ms）',2,40,0.5,12),p('temp','Temperature (°C)','温度（°C）',6.3,25,0.1,6.3)]),
L('cable-equation','3. The cable: how far a signal reaches','3. ケーブル：信号はどこまで届くか',
 r"""A dendrite is a thin tube of salty fluid wrapped in a leaky insulator. Current flows along the core through the axial resistance and leaks out through the membrane resistance, and in the steady state the voltage obeys \(\lambda^2V^{\prime\prime}=V\). Its solutions decay over the length constant \(\lambda=\sqrt{R_m d/4R_i}\), which grows only as the square root of the diameter.

Try: Compare the voltage near the sealed tip with the voltage near the soma, where current drains away.

On a real neuron the two ends of a dendrite are different: the tip is sealed, so no current escapes there and the voltage flattens, while the soma is a large patch of membrane that drains current. Rall described the soma by the ratio \(\rho\) of its conductance to that of a semi-infinite cable of the same dendrite.

The same cable physics limits how fast a bare axon conducts, \(v\propto\sqrt d\); wrapping the axon in myelin raises \(R_m\) and cuts the capacitance, so the signal jumps from one node of Ranvier to the next and speed grows in proportion to \(d\).""",
 r"""樹状突起は、漏れのある絶縁体に包まれた、塩を含む液体の細い管です。電流は芯に沿って軸方向の抵抗を通って流れ、膜の抵抗を通って漏れ出し、定常状態では電圧は \(\lambda^2V^{\prime\prime}=V\) に従います。その解は長さ定数 \(\lambda=\sqrt{R_m d/4R_i}\) の距離で減衰し、\(\lambda\) は直径の平方根でしか増えません。

試す：閉じた先端の近くと、電流を吸い込む細胞体の近くで、電圧を比べてください。

実際のニューロンでは、樹状突起の両端は性質が違います。先端は閉じていて電流が逃げられないので電圧は平らになり、細胞体は電流を吸い込む大きな膜です。ロールは細胞体を、そのコンダクタンスと同じ樹状突起の半無限ケーブルのコンダクタンスの比 \(\rho\) で表しました。

同じケーブルの物理が、むき出しの軸索の伝導速度 \(v\propto\sqrt d\) を制限します。軸索を髄鞘で包むと \(R_m\) が上がり容量が下がるので、信号はランビエ絞輪から次の絞輪へ跳び、速度は \(d\) に比例して増えます。""",
 [('Cable equation','ケーブル方程式',r"\lambda^2\frac{d^2V}{dx^2}=V"),
  ('Length constant','長さ定数',r"\lambda=\sqrt{\frac{R_m\,d}{4R_i}}"),
  ('Soma and sealed tip','細胞体と閉じた先端',r"\begin{aligned}V'(0)&=\frac{\rho}{\lambda}V(0)\\V'(L)&=0\end{aligned}"),
  ('Between soma and input','細胞体と入力の間',r"\begin{aligned}&x\le x_0:\quad V(x)\propto\\&\quad\Bigl(\cosh\dfrac{x}{\lambda}+\rho\sinh\dfrac{x}{\lambda}\Bigr)\cosh\dfrac{L-x_0}{\lambda}\end{aligned}"),
  ('Between input and tip','入力と先端の間',r"\begin{aligned}&x\ge x_0:\quad V(x)\propto\\&\quad\Bigl(\cosh\dfrac{x_0}{\lambda}+\rho\sinh\dfrac{x_0}{\lambda}\Bigr)\cosh\dfrac{L-x}{\lambda}\end{aligned}"),
  ('Speed in myelin','髄鞘のある軸索の速度',r"v_{\rm myelin}\approx6\ {\rm m\,s^{-1}}\ \text{per }\mu\mathrm{m}")],
 r'With \(R_m=20\,000\ \Omega\,{\rm cm}^2\), \(R_i=100\ \Omega\,{\rm cm}\) and \(d=2\) µm, \(\lambda=\sqrt{20\,000\times2\times10^{-4}/400}=0.1\) cm \(=1.00\) mm. Injecting at the soma end of a 2 mm dendrite, the sealed tip reaches \(1/\cosh2=0.266\) of the injected voltage, twice the infinite-cable value \(e^{-2}=0.135\), because the sealed end reflects current. Injecting at the tip instead, the soma sees \(1/(\cosh2+\rho\sinh2)\): 0.266 with no soma load, 0.135 for \(\rho=1\), exactly \(e^{-2}\) because a soma with \(\rho=1\) looks to the dendrite like an endless continuation of itself, and 0.068 for \(\rho=3\). Quadrupling the diameter only doubles \(\lambda\). A myelinated fiber of 10 µm conducts at about 60 m/s; a bare fiber of the same size, at roughly 3 m/s.',
 r'\(R_m=20\,000\ \Omega\,{\rm cm}^2\)、\(R_i=100\ \Omega\,{\rm cm}\)、\(d=2\) µm なら、\(\lambda=\sqrt{20\,000\times2\times10^{-4}/400}=0.1\) cm \(=1.00\) mm です。長さ 2 mm の樹状突起の細胞体側の端から注入すると、閉じた先端は注入した電圧の \(1/\cosh2=0.266\) に達し、無限ケーブルの値 \(e^{-2}=0.135\) の 2 倍になります。閉じた端が電流を跳ね返すからです。逆に先端から注入すると、細胞体に届くのは \(1/(\cosh2+\rho\sinh2)\) で、細胞体の負荷がなければ 0.266、\(\rho=1\) では 0.135、\(\rho=3\) では 0.068 です。\(\rho=1\) でちょうど \(e^{-2}\) になるのは、\(\rho=1\) の細胞体が樹状突起から見ると自分自身の無限の続きのように見えるからです。直径を 4 倍にしても \(\lambda\) は 2 倍にしかなりません。直径 10 µm の有髄線維は約 60 m/s で伝導し、同じ太さのむき出しの線維は 3 m/s 程度です。',
 r'The cable here is passive: real dendrites carry voltage-gated channels that can boost or reshape signals, and they branch, which the one-dimensional model ignores. Transient signals decay faster than the steady state shown, because the membrane capacitance also draws current. The two speed laws are empirical rules of thumb, Hursh’s 6 m/s per µm for myelinated mammalian fibers and a \(\sqrt d\) fit for bare ones. In the 3D neuron the diameters, the spines and the myelin are drawn several times thicker than life.',
 r'ここでのケーブルは受動的です。実際の樹状突起には信号を増幅したり形を変えたりする電位依存性チャネルがあり、また枝分かれしますが、1 次元のモデルはそれを無視しています。膜容量も電流を引き込むので、過渡的な信号は示した定常状態より速く減衰します。二つの速度の法則は経験則で、有髄の哺乳類線維にはハーシュの 1 µm あたり 6 m/s、むき出しの線維には \(\sqrt d\) の当てはめを使っています。3D のニューロンでは、直径、スパイン、髄鞘を実物の何倍も太く描いています。',
 'Why does the length constant grow only as the square root of the diameter?','長さ定数が直径の平方根でしか増えないのはなぜですか？',
 r'The axial resistance per unit length falls as the cross-section, \(4R_i/\pi d^2\), but the membrane resistance of a unit length also falls, as \(R_m/\pi d\), because a thicker tube has more surface to leak through. The length constant is the square root of their ratio, \(\sqrt{(R_m/\pi d)/(4R_i/\pi d^2)}=\sqrt{R_md/4R_i}\).',
 r'単位長さあたりの軸方向の抵抗は断面積に反比例して \(4R_i/\pi d^2\) と下がりますが、単位長さあたりの膜の抵抗も \(R_m/\pi d\) と下がります。太い管ほど漏れ出す表面が大きいからです。長さ定数はその比の平方根 \(\sqrt{(R_m/\pi d)/(4R_i/\pi d^2)}=\sqrt{R_md/4R_i}\) です。',
 [p('d',r'Diameter \(d\) (µm)',r'直径 \(d\)（µm）',0.5,10,0.1,2),p('rm',r'Membrane resistance \(R_m\) (\(\Omega\,\mathrm{cm}^2\))',r'膜抵抗 \(R_m\)（\(\Omega\,\mathrm{cm}^2\)）',5000,50000,1000,20000),p('len',r'Length \(L\) (mm)',r'長さ \(L\)（mm）',0.2,5,0.1,2),p('x0',r'Pipette position \(x_0/L\)',r'ピペットの位置 \(x_0/L\)',0,1,0.01,0.75),p('rho',r'Soma load \(\rho=G_{\mathrm{soma}}/G_\infty\)',r'細胞体の負荷 \(\rho=G_{\mathrm{soma}}/G_\infty\)',0,5,0.1,1)])])
