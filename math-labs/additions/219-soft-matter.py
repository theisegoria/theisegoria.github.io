# Addition by hand: soft condensed matter (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('soft-matter','Soft condensed matter: polymers, colloids and liquid crystals','ソフトマター：高分子・コロイド・液晶',r"""Rubber, paint, milk, gels and the display in a watch are soft matter: materials whose building blocks are large compared with atoms and are held together by energies not much bigger than \(kT\), so that heat alone keeps rearranging them. That one fact explains their behavior.

A polymer coil resists being stretched not because its bonds strain but because a straight chain has far fewer shapes than a crumpled one, so rubber pulls back by entropy and gets stiffer when it is heated. Colloidal particles a few hundred nanometers across stay dispersed only while an electrical double layer of ions keeps them a few nanometers apart, and a pinch of salt can collapse that barrier and make them clump.

Rod-shaped molecules line up on cooling into a liquid that flows yet has a direction, a nematic, and lose that order again in a sudden jump. These experiments pull on a single chain and a rubber band, push two colloidal spheres together through the DLVO potential to find the salt at which they stick, and simulate a thousand rods to watch the nematic order appear.""",r"""ゴム、塗料、牛乳、ゲル、腕時計の表示はソフトマターです。構成単位が原子に比べて大きく、\(kT\) とあまり変わらない大きさのエネルギーで結びついているので、熱だけで絶えず組み替えられる物質です。その一つの事実が、ふるまいを説明します。

高分子の糸まりが引き伸ばしに逆らうのは、結合がひずむからではなく、まっすぐな鎖のとれる形がしわくちゃな鎖よりはるかに少ないからです。そのためゴムはエントロピーによって縮もうとし、温めると硬くなります。数百ナノメートルのコロイド粒子が分散していられるのは、イオンの電気二重層が粒子を数ナノメートル離している間だけで、少しの塩がその障壁を崩すと粒子は凝集します。

棒状の分子は冷やすと向きをそろえ、流れるのに方向をもつ液体、ネマチックになり、その秩序は急な跳びとともに再び失われます。ここでの実験では、1 本の鎖と輪ゴムを引っ張り、DLVO ポテンシャルを通して 2 つのコロイド球を近づけて粒子がくっつく塩濃度を求め、1000 本の棒をシミュレーションしてネマチックの秩序が現れる様子を見ます。""",'physics',r'Statistical mechanics (the Boltzmann factor and free energy), Brownian motion, electrostatics in a medium',r'統計力学（ボルツマン因子と自由エネルギー）、ブラウン運動、媒質中の静電気学','A. Alexander-Katz · Polymer Physics (MIT OpenCourseWare 3.063)','https://ocw.mit.edu/courses/3-063-polymer-physics-spring-2007/',[
L('soft-polymer-chain','1. A polymer as a random walk','1. ランダムウォークとしての高分子',
 r"""A flexible polymer is a chain of thousands of bonds, each free to rotate. Group them into Kuhn segments of length \(b\), long enough that one segment forgets the direction of the last, and the chain becomes a random walk of \(N\) steps: its ends lie about \(b\sqrt N\) apart, far less than the contour length \(Nb\).

Try: Drag the gold marker to unroll the chain, change the polymer to see how the real force scales with the Kuhn length, and drag the point on the rubber curve.

Pull the ends apart with a force \(f\) and each segment prefers, slightly, to point along it, with Boltzmann weight \(e^{x\cos\theta}\) where \(x=fb/kT\). Averaging gives the Langevin function: linear for small pulls, with the chain behaving as a spring of stiffness \(3kT/Nb^2\), and saturating at full length. The spring is entropic: nothing is strained, there are simply fewer ways to be long. A rubber band is a network of such chains crosslinked together, and its stress at stretch \(\lambda\) follows from the same counting.""",
 r"""しなやかな高分子は、それぞれが自由に回転できる何千もの結合からなる鎖です。結合を、1 本が前の 1 本の向きを忘れるほど長いクーン線分（長さ \(b\)）にまとめると、鎖は \(N\) 歩のランダムウォークになります。両端の距離はおよそ \(b\sqrt N\) で、輪郭長 \(Nb\) よりはるかに短くなります。

試す：金色の目印をドラッグして鎖をほどき、高分子を変えて実際の力がクーン長とともにどう変わるかを見て、ゴムの曲線上の点をドラッグしてください。

力 \(f\) で両端を引き離すと、各線分はボルツマンの重み \(e^{x\cos\theta}\)（\(x=fb/kT\)）でわずかに力の向きを好むようになります。平均するとランジュバン関数が得られます。小さな引っ張りでは線形で、鎖は剛性 \(3kT/Nb^2\) のばねのようにふるまい、全長で飽和します。このばねはエントロピーによるもので、何もひずんではおらず、長くなる仕方が少ないだけです。輪ゴムはこのような鎖を架橋した網目で、伸長比 \(\lambda\) での応力も同じ数え方から得られます。""",
 [('Direction of a segment','線分の向きの分布',r"\begin{aligned}p(\cos\theta)&\propto e^{x\cos\theta}\\x&=\frac{fb}{kT}\end{aligned}"),
  ('Drawing a random direction','向きを無作為に選ぶ式',r"\cos\theta=1+\frac{\ln\!\bigl(u+(1-u)e^{-2x}\bigr)}{x}"),
  ('Langevin function','ランジュバン関数',r"\frac{\langle X\rangle}{Nb}=\mathcal L(x)=\coth x-\frac1x\approx\frac x3"),
  ('Stress in rubber','ゴムの応力',r"\sigma=nkT\Bigl(\lambda-\frac1{\lambda^2}\Bigr)")],
 r'Double-stranded DNA has \(b\approx100\) nm, so at 25 °C, where \(kT=4.116\) pN nm, a pull of 0.1 pN already gives \(x=2.43\). The Langevin function gives a mean extension of \(\mathcal L(2.43)=0.604\) of the contour length, while the Gaussian estimate \(x/3=0.810\) overshoots by a third. Reaching 90% of full length needs \(x=10.0\): 0.41 pN for DNA but 50 pN for polyisoprene with \(b=0.82\) nm, which is why optical tweezers stretch DNA with tiny forces. Natural rubber with \(nkT=0.4\) MPa (about \(9.7\times10^{25}\) chains per cubic meter) stretched to \(\lambda=2\) carries a nominal stress of \(1.75\,nkT=0.70\) MPa.',
 r'二本鎖 DNA は \(b\approx100\) nm なので、\(kT=4.116\) pN nm となる 25 °C では、0.1 pN の引っ張りですでに \(x=2.43\) になります。ランジュバン関数による平均の伸びは輪郭長の \(\mathcal L(2.43)=0.604\) 倍で、ガウスの見積もり \(x/3=0.810\) は 3 分の 1 ほど過大です。全長の 90% に達するには \(x=10.0\) が必要で、DNA では 0.41 pN ですが、\(b=0.82\) nm のポリイソプレンでは 50 pN です。光ピンセットがごく小さな力で DNA を伸ばせるのはこのためです。\(nkT=0.4\) MPa（1 立方メートルあたり約 \(9.7\times10^{25}\) 本の鎖）の天然ゴムを \(\lambda=2\) まで伸ばすと、公称応力は \(1.75\,nkT=0.70\) MPa です。',
 r'The freely jointed chain ignores excluded volume (real coils in a good solvent swell, with size growing as \(N^{0.588}\)) and treats a stiff molecule such as DNA as straight rods with sharp joints; the wormlike chain model fits DNA better near full extension. The drawing uses 60 segments, whereas a real DNA molecule of a few micrometers has tens. Rubber here is the affine network of Gaussian chains, which misses the stiffening of real rubber at large stretch and the softening (the Mooney-Rivlin correction) at moderate stretch.',
 r'自由連結鎖は排除体積を無視しています（良溶媒中の実際の糸まりは膨らみ、大きさは \(N^{0.588}\) のように増えます）。また DNA のような硬い分子を、鋭い関節をもつまっすぐな棒の列として扱っています。全長に近い伸びでは、みみず鎖モデルの方が DNA によく合います。図は 60 個の線分を使っていますが、数マイクロメートルの実際の DNA 分子では数十個です。ここでのゴムはガウス鎖のアフィン網目で、大きな伸びでの実際のゴムの硬化や、中程度の伸びでの軟化（ムーニー・リブリンの補正）は表しません。',
 'Why does a stretched rubber band, unlike a steel spring, pull harder when it is warmed?','引き伸ばした輪ゴムが、鋼のばねと違って、温めるとより強く引っ張るのはなぜですか？',
 r'Its tension comes from entropy, not from stretched bonds: the restoring force is \(kT\) times the rate at which the number of chain shapes falls with length. Raising \(T\) raises that force in proportion, so the modulus \(nkT\) grows with temperature.',
 r'張力は、伸びた結合からではなくエントロピーから生まれます。復元力は、長さとともに鎖の形の数が減る割合に \(kT\) を掛けたものです。\(T\) を上げるとその力は比例して大きくなるので、弾性率 \(nkT\) は温度とともに増えます。',
 [p('x',r'Pulling force \(x=fb/kT\)',r'引っ張る力 \(x=fb/kT\)',0,20,0.05,2.4),c('poly','Polymer','高分子',0,3,1,3,[['Polyisoprene, b = 0.82 nm','ポリイソプレン、b = 0.82 nm'],['Polyethylene, b = 1.4 nm','ポリエチレン、b = 1.4 nm'],['Polystyrene, b = 1.8 nm','ポリスチレン、b = 1.8 nm'],['DNA, b = 100 nm','DNA、b = 100 nm']]),p('lam',r'Rubber stretch \(\lambda\)',r'ゴムの伸長比 \(\lambda\)',0.5,4,0.05,2)]),
L('soft-dlvo-colloids','2. Colloids: when particles stick','2. コロイド：粒子がくっつくとき',
 r"""Any two particles of the same material attract through the van der Waals force, summed over every pair of molecules; for spheres of radius \(a\) it grows like \(Aa/12h\) as the gap \(h\) closes, so without a defense every colloid would clump. In water the defense is charge.

Try: Change the salt and its valence and watch the barrier and \(W\).

Each particle carries a surface potential \(\psi_0\) and a diffuse cloud of counterions around it, a double layer about one Debye length \(\kappa^{-1}\) thick. When two clouds overlap, the osmotic pressure of the extra ions pushes the particles apart with an energy that falls as \(e^{-\kappa h}\). Derjaguin, Landau, Verwey and Overbeek added the two.

At low salt the repulsion wins at a few nanometers and the total has a barrier of many \(kT\); adding salt compresses the double layer, the barrier sinks, and at the critical coagulation concentration it vanishes. Fuchs turned the barrier into a rate: the stability ratio \(W\) is how many times slower than every collision sticking the particles pair up.""",
 r"""同じ物質の 2 つの粒子は、すべての分子の対について足し合わせたファンデルワールス力で引き合います。半径 \(a\) の球では、すき間 \(h\) が縮むと \(Aa/12h\) のように大きくなるので、何の防御もなければどのコロイドも凝集してしまいます。水中では電荷が防御になります。

試す：塩の濃度と価数を変えて、障壁と \(W\) を見てください。

各粒子は表面電位 \(\psi_0\) をもち、そのまわりに対イオンの拡散した雲、厚さがほぼデバイ長 \(\kappa^{-1}\) の電気二重層をまとっています。2 つの雲が重なると、余分なイオンの浸透圧が粒子を押し離し、そのエネルギーは \(e^{-\kappa h}\) のように減ります。デルヤーギン、ランダウ、フェルウェー、オーバービークは、この 2 つを足し合わせました。

塩が少ないと数ナノメートルで斥力が勝ち、合計には何 \(kT\) もの障壁ができます。塩を加えると二重層が縮んで障壁が下がり、臨界凝集濃度で消えます。フックスは障壁を速さに変えました。安定度比 \(W\) は、衝突のたびにくっつく場合に比べて、粒子が対をつくるのが何倍遅いかを表します。""",
 [('Van der Waals attraction','ファンデルワールス引力',r"V_A=-\frac A6\Bigl[\frac{2a^2}{r^2-4a^2}+\frac{2a^2}{r^2}+\ln\frac{r^2-4a^2}{r^2}\Bigr]"),
  ('Double-layer repulsion','電気二重層の斥力',r"V_R=64\pi\varepsilon\Bigl(\frac{kT}{ze}\Bigr)^{2}\tanh^2\!\Bigl(\frac{ze\psi_0}{4kT}\Bigr)\frac{a^2}{r}e^{-\kappa h}"),
  ('Debye length','デバイ長',r"\kappa^2=\frac{2z^2e^2N_Ac}{\varepsilon kT}"),
  ('Stability ratio','安定度比',r"W=2a\int_{2a}^{\infty}\frac{e^{V/kT}}{r^2}\,dr")],
 r'Take spheres of radius 100 nm in water at 25 °C with \(A=10^{-20}\) J and \(\psi_0=25\) mV, in 31.6 mM of a 1:1 salt such as NaCl. The Debye length is 1.71 nm and the barrier stands 16.8 \(kT\) high, 0.97 nm from contact, giving \(W\approx4.5\times10^{4}\): the dispersion survives tens of thousands of times longer than one with no barrier. The barrier vanishes at 143 mM. For a 2:2 salt the critical concentration is 29.0 mM and for a 3:3 salt 9.43 mM, ratios \(1:0.203:0.066\).',
 r'25 °C の水中で半径 100 nm の球を、\(A=10^{-20}\) J、\(\psi_0=25\) mV とし、NaCl のような 1:1 塩が 31.6 mM ある場合を考えます。デバイ長は 1.71 nm で、障壁の高さは 16.8 \(kT\)、位置は接触から 0.97 nm です。\(W\approx4.5\times10^{4}\) となり、分散は障壁のない場合より何万倍も長く保たれます。障壁は 143 mM で消えます。2:2 塩では臨界濃度は 29.0 mM、3:3 塩では 9.43 mM で、比は \(1:0.203:0.066\) です。',
 r'The double-layer term is the linear superposition approximation, accurate when the gap exceeds a Debye length; the attraction ignores retardation, which weakens it beyond about 10 nm, and the integral is cut at 0.3 nm, where real surfaces meet hydration and Born repulsion. The salts are symmetric (z:z); in practice the Schulze-Hardy rule concerns the valence of the counterion. The stability ratio leaves out the hydrodynamic drag that slows close approach, so it underestimates \(W\) somewhat.',
 r'二重層の項は線形重ね合わせ近似で、すき間がデバイ長より大きいときに正確です。引力は遅延効果を無視していますが、遅延は約 10 nm より遠くで引力を弱めます。積分は 0.3 nm で打ち切っていて、実際の表面はそこで水和やボルンの斥力に出会います。塩は対称（z:z）としていますが、実際のシュルツェ・ハーディの規則は対イオンの価数についてのものです。安定度比は、近づくのを遅らせる流体の抵抗を省いているので、\(W\) をいくらか小さく見積もります。',
 'Why does a river deposit its clay where it meets the sea?','川が海に出会うところで粘土を堆積させるのはなぜですか？',
 r'Seawater is about 0.5 M in salt, which shrinks the Debye length to under half a nanometer and removes the double-layer barrier that kept the clay particles apart in fresh water. They coagulate into flocs heavy enough to settle, building deltas and estuary mud.',
 r'海水の塩濃度は約 0.5 M で、デバイ長を 0.5 ナノメートル未満に縮め、淡水中で粘土粒子を離していた二重層の障壁を取り除きます。粒子は凝集して沈むほど重いフロックになり、三角州や河口の泥をつくります。',
 [p('lc',r'Salt \(\log_{10}(c/\mathrm{mM})\)',r'塩濃度 \(\log_{10}(c/\mathrm{mM})\)',-1,3,0.05,1.5),c('z','Salt valence','塩の価数',1,3,1,1,[['1:1 (NaCl)','1:1（NaCl）'],['2:2 (MgSO₄)','2:2（MgSO₄）'],['3:3','3:3']]),p('psi',r'Surface potential \(\psi_0\) (mV)',r'表面電位 \(\psi_0\)（mV）',10,40,1,25)]),
L('soft-nematic-order','3. Liquid crystals: the nematic-isotropic transition','3. 液晶：ネマチック・等方相転移',
 r"""Rod-shaped molecules such as those in a display flow like a liquid, but below a certain temperature they point, on average, along a common axis, the director \(\mathbf n\). The degree of alignment is the order parameter \(S=\langle P_2(\cos\theta)\rangle\), the average of \(\tfrac12(3\cos^2\theta-1)\) over the angle \(\theta\) to the director: 1 for perfect order, 0 for random orientations.

Try: Set the temperature, press Play to watch a quench from random orientations, and compare the two theories.

Because a rod and its reverse are the same, the order is a tensor \(Q\), and \(S\) is its largest eigenvalue. The simplest model puts one rod on each site of a cubic lattice and lets neighbors gain energy \(-\varepsilon P_2(\cos\theta_{ij})\), the Lebwohl-Lasher model.

Mean field theory, due to Maier and Saupe, replaces the neighbors by their average and predicts a first-order transition: \(S\) jumps from 0 to 0.429 at \(kT=1.3212\,\varepsilon\). Simulation shows the real transition is still first order but lower, at \(1.1232\,\varepsilon\), because the neighbors fluctuate. A quench does not reach that order at once: it first leaves domains pointing different ways, which the colors in the scene reveal, and they merge only slowly.""",
 r"""ディスプレイに使われるような棒状の分子は液体のように流れますが、ある温度より下では、平均として共通の軸、配向ベクトル \(\mathbf n\) の向きを向きます。そろい具合は秩序変数 \(S=\langle P_2(\cos\theta)\rangle\) で表します。これは配向ベクトルとの角 \(\theta\) についての \(\tfrac12(3\cos^2\theta-1)\) の平均で、完全な秩序では 1、無作為な向きでは 0 です。

試す：温度を決め、再生を押して無作為な向きからの急冷を見て、2 つの理論を比べてください。

棒とそれを逆向きにしたものは同じなので、秩序はテンソル \(Q\) で表され、\(S\) はその最大固有値です。最も簡単なモデルは、立方格子の各点に棒を 1 本ずつ置き、隣り合う棒がエネルギー \(-\varepsilon P_2(\cos\theta_{ij})\) を得るとするもので、レボール・ラッシャー模型と呼ばれます。

マイヤーとザウペによる平均場理論は、隣の棒をその平均で置き換え、1 次転移を予言します。\(kT=1.3212\,\varepsilon\) で \(S\) が 0 から 0.429 へ跳びます。シミュレーションによると、実際の転移もやはり 1 次ですが、隣の棒がゆらぐため、より低い \(1.1232\,\varepsilon\) で起こります。急冷してもすぐにその秩序に達するわけではありません。まず違う向きを向いたドメインが残り、場面の色でそれが見え、ドメインはゆっくりとしか合体しません。""",
 [('Order parameter','秩序変数',r"\begin{aligned}S&=\bigl\langle P_2(\mathbf u\cdot\mathbf n)\bigr\rangle\\P_2(x)&=\tfrac12(3x^2-1)\end{aligned}"),
  ('Order tensor','秩序テンソル',r"Q=\Bigl\langle\tfrac32\,\mathbf u\mathbf u^{\mathsf T}-\tfrac12 I\Bigr\rangle"),
  ('Lebwohl–Lasher energy','レブウォール・ラッシャー模型のエネルギー',r"E=-\varepsilon\sum_{\langle ij\rangle}P_2(\mathbf u_i\cdot\mathbf u_j)"),
  ('Mean-field equation','平均場の方程式',r"S=\frac{\int_0^1P_2\,e^{6\varepsilon SP_2/kT}\,dx}{\int_0^1e^{6\varepsilon SP_2/kT}\,dx}")],
 r'In mean field each rod feels the field \(m=6\varepsilon S/kT\) from its six neighbors. The free energy of the ordered solution equals that of the disordered one when \(m=1.948\), which gives \(S=0.429\) and \(kT/\varepsilon=6\times0.429/1.948=1.3212\), that is \(0.2202\) times the coordination number. At \(kT=0.9\,\varepsilon\) mean field predicts \(S=0.790\), while the simulation of 1000 rods gives 0.704: mean field overestimates the order because it ignores the neighbors’ own wobbling. A quench to that temperature reaches \(S\approx0.7\) within a few hundred sweeps.',
 r'平均場では、各棒は 6 つの隣の棒から場 \(m=6\varepsilon S/kT\) を受けます。秩序のある解の自由エネルギーが無秩序な解のものと等しくなるのは \(m=1.948\) のときで、\(S=0.429\) と \(kT/\varepsilon=6\times0.429/1.948=1.3212\) が得られます。これは配位数の \(0.2202\) 倍です。\(kT=0.9\,\varepsilon\) では平均場は \(S=0.790\) を予言しますが、1000 本の棒のシミュレーションでは 0.704 です。平均場は隣の棒自身のゆらぎを無視するので、秩序を大きく見積もります。その温度への急冷は、数百スイープのうちに \(S\approx0.7\) に達します。',
 r'The lattice model fixes the rods’ positions, so it describes orientational order only; real nematics are fluids, and the transition in real materials (about 35 °C for 5CB) is more weakly first order, with a jump in \(S\) nearer 0.3. A lattice of \(10^3\) rods rounds the transition and leaves \(S\approx0.05\) in the isotropic phase; the value 1.1232 comes from much larger lattices. Monte Carlo sweeps are not physical time, so the quench shows the sequence of events, not their speed.',
 r'格子模型では棒の位置が固定されているので、向きの秩序だけを表します。実際のネマチックは流体で、実際の物質での転移（5CB では約 35 °C）はもっと弱い 1 次転移で、\(S\) の跳びは 0.3 に近くなります。\(10^3\) 本の棒の格子では転移がなまり、等方相にも \(S\approx0.05\) が残ります。1.1232 という値は、はるかに大きな格子から得られたものです。モンテカルロスイープは物理的な時間ではないので、急冷が示すのはできごとの順序で、その速さではありません。',
 r'Why must the nematic order parameter be built from \(\cos^2\theta\) rather than \(\cos\theta\)?',r'ネマチックの秩序変数を \(\cos\theta\) ではなく \(\cos^2\theta\) からつくらなければならないのはなぜですか？',
 r'A rod pointing along \(\mathbf n\) and one pointing along \(-\mathbf n\) are the same object, so any measure of order must be even in \(\cos\theta\). The average of \(\cos\theta\) is zero in a nematic; \(P_2(\cos\theta)\) is the lowest even function that vanishes for random orientations.',
 r'\(\mathbf n\) の向きを向いた棒と \(-\mathbf n\) の向きを向いた棒は同じものなので、秩序の尺度は \(\cos\theta\) について偶でなければなりません。ネマチックでは \(\cos\theta\) の平均は 0 です。\(P_2(\cos\theta)\) は、無作為な向きで 0 になる最も次数の低い偶関数です。',
 [p('T',r'Temperature \(kT/\varepsilon\)',r'温度 \(kT/\varepsilon\)',0.4,1.8,0.01,0.9)])])
