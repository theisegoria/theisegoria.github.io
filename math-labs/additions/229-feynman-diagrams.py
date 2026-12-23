# Addition by hand: Feynman diagrams (exec'd by build.py). Lab 1 is 3D.
add_expansion('feynman-diagrams','Feynman diagrams: QED cross sections at tree level','ファインマン図：ツリーレベルのQED断面積',r"""A Feynman diagram is a term in a perturbation series drawn as a picture, and at the lowest order, the tree level, a handful of them predict the measured cross sections of electrodynamics to a few percent.

Each line and vertex stands for a factor: an external electron brings a spinor, an internal photon of four-momentum \(q\) a propagator \(-ig_{\mu\nu}/q^2\), and every vertex a factor \(-ie\gamma^\mu\) that ties four-momentum conservation to the coupling \(\alpha=e^2/4\pi\approx1/137\). Squaring the sum of the diagrams, averaging over the initial spins and summing over the final ones, turns a picture into a number that can be compared with a detector.

The topology of a diagram already says a lot. A photon in the s channel, made by annihilation, carries the full collision energy and gives cross sections that fall like \(1/s\); a photon exchanged in the t channel carries a small momentum transfer at small angles and gives the forward peak of Rutherford scattering.

These experiments run electron-positron annihilation into muon pairs, adding the Z boson to the photon, scatter fast electrons off a nucleus to see what the electron’s spin does to Rutherford’s formula, and scatter photons off electrons with the two diagrams of Compton scattering.""",r"""ファインマン図は摂動級数の一つの項を絵として描いたもので、最低次、つまりツリーレベルでは、そのいくつかだけで電磁気学の測定された断面積を数パーセントの精度で予言します。

線と頂点はそれぞれ一つの因子を表します。外線の電子はスピノルを、4 元運動量 \(q\) の内線の光子は伝播関数 \(-ig_{\mu\nu}/q^2\) をもたらし、各頂点は、4 元運動量の保存を結合定数 \(\alpha=e^2/4\pi\approx1/137\) に結びつける因子 \(-ie\gamma^\mu\) をもたらします。図の和を 2 乗し、始状態のスピンについて平均し、終状態のスピンについて和をとると、絵が検出器と比べられる数に変わります。

図の形だけでも多くのことが分かります。対消滅で生まれる s チャンネルの光子は衝突の全エネルギーを運び、断面積は \(1/s\) のように減ります。t チャンネルで交換される光子は、小さな角度では小さな運動量移行しか運ばず、ラザフォード散乱の前方のピークを生みます。

ここでの実験では、電子と陽電子の対消滅によるミューオン対の生成を、光子に Z ボソンを加えて調べ、速い電子を原子核で散乱させて電子のスピンがラザフォードの公式に何をするかを確かめ、光子を電子で散乱させるコンプトン散乱を二つの図から計算します。""",'physics',r'The Dirac equation and spinors, second quantization, special relativity and four-vectors',r'ディラック方程式とスピノル、第二量子化、特殊相対性理論と 4 元ベクトル','D. Tong · Lectures on Quantum Field Theory, chapter 6: Quantum Electrodynamics (University of Cambridge)','https://www.damtp.cam.ac.uk/user/tong/qft.html',[
L('fd-ee-mumu','1. Electron-positron annihilation into muon pairs','1. 電子と陽電子の対消滅によるミューオン対の生成',
 r"""The cleanest process in particle physics has one diagram: an electron and a positron annihilate into a virtual photon, which turns into a muon and an antimuon.

Try: Drag the muon to change the angle, and drag the gold point on the graph to change the energy.

The photon carries the whole collision energy \(\sqrt s\), its propagator is \(1/s\), and the squared amplitude, summed over spins at energies far above the muon mass, is \(e^4(1+\cos^2\theta)\), where \(\theta\) is the angle between the outgoing muon and the incoming electron. The \(1\) and the \(\cos^2\theta\) come from the two ways the helicities can line up, and the result is the total cross section \(\sigma=4\pi\alpha^2/3s\), about 87 nb divided by \(s\) in GeV\(^2\).

The same final state can also be reached through a Z boson. Its propagator \(1/(s-M_Z^2+iM_Z\Gamma_Z)\) makes a resonance a hundred and seventy times the QED value at \(\sqrt s=M_Z\), and because the Z couples differently to left- and right-handed fermions, its interference with the photon adds a term in \(\cos\theta\): more muons go backward below the peak and forward above it. That forward-backward asymmetry, measured at PETRA and TRISTAN in the 1980s, was the first sign of the weak force in electron collisions. In the scene the surface around the collision point has radius \(d\sigma/d\Omega\) in each direction.""",
 r"""素粒子物理で最もきれいな過程には図が一つしかありません。電子と陽電子が対消滅して仮想光子になり、それがミューオンと反ミューオンに変わります。

試す：ミューオンをドラッグして角度を変え、グラフ上の金色の点をドラッグしてエネルギーを変えてください。

光子は衝突の全エネルギー \(\sqrt s\) を運び、その伝播関数は \(1/s\) です。ミューオンの質量よりはるかに高いエネルギーでスピンについて和をとった振幅の 2 乗は \(e^4(1+\cos^2\theta)\) で、\(\theta\) は出ていくミューオンと入ってくる電子のなす角です。\(1\) と \(\cos^2\theta\) はヘリシティのそろい方の 2 通りから来て、全断面積は \(\sigma=4\pi\alpha^2/3s\)、およそ 87 nb を GeV\(^2\) 単位の \(s\) で割った値になります。

同じ終状態には Z ボソンを通っても行けます。その伝播関数 \(1/(s-M_Z^2+iM_Z\Gamma_Z)\) は、\(\sqrt s=M_Z\) で QED の値の 170 倍の共鳴を作ります。また Z は左巻きと右巻きのフェルミオンに異なる強さで結合するので、光子との干渉によって \(\cos\theta\) の項が加わります。ピークより下ではミューオンが後ろへ多く飛び、上では前へ多く飛ぶのです。この前後方非対称は 1980 年代に PETRA と TRISTAN で測定され、電子の衝突で弱い力が現れた最初のしるしでした。シーンでは、衝突点を囲む曲面の各方向の半径が \(d\sigma/d\Omega\) です。""",
 [('Cross section by angle','角度ごとの断面積',r"\frac{d\sigma}{d\Omega}=\frac{\alpha^2}{4s}\bigl[A_0(1+\cos^2\theta)+A_1\cos\theta\bigr]"),
  ('Total from the photon alone','光子だけの全断面積',r"\sigma_{\rm QED}=\frac{4\pi\alpha^2}{3s}"),
  ('Z resonance','Z 共鳴',r"\chi=\frac{s}{s-M_Z^2+iM_Z\Gamma_Z}"),
  ('Symmetric part','対称な部分',r"A_0=1+2v^2\mathrm{Re}\,\chi+(v^2+a^2)^2|\chi|^2"),
  ('Asymmetric part','非対称な部分',r"A_1=4a^2\mathrm{Re}\,\chi+8v^2a^2|\chi|^2"),
  ('Forward-backward asymmetry','前後方非対称',r"A_{FB}=\frac{3A_1}{8A_0}")],
 r'At \(\sqrt s=35\) GeV the QED cross section is \(4\pi\alpha^2/3s\), which with \(\alpha=1/128.9\) is 0.080 nb, and the Z changes it by only 0.3%, but it tilts the angular distribution: \(A_{FB}=-0.091\). At 58 GeV the asymmetry has grown to \(-0.34\). On the peak, \(\sqrt s=91.19\) GeV, \(|\chi|=M_Z/\Gamma_Z=36.5\) and the cross section is 1.98 nb, 168 times the QED value of 0.0118 nb, while the asymmetry is only 0.017 because the vector coupling of the charged leptons is so small.',
 r'\(\sqrt s=35\) GeV では QED の断面積は \(4\pi\alpha^2/3s\) で、\(\alpha=1/128.9\) とすると 0.080 nb です。Z はこれを 0.3% しか変えませんが、角度分布を傾け、\(A_{FB}=-0.091\) になります。58 GeV では非対称は \(-0.34\) まで大きくなります。ピーク \(\sqrt s=91.19\) GeV では \(|\chi|=M_Z/\Gamma_Z=36.5\) で、断面積は 1.98 nb となり、QED の値 0.0118 nb の 168 倍ですが、荷電レプトンのベクトル結合がとても小さいので、非対称は 0.017 にすぎません。',
 r'Tree level only, with the coupling fixed at \(\alpha(M_Z)=1/128.9\), \(\sin^2\theta_W=0.2312\), and the muon mass neglected. Radiation of photons from the incoming beams, which lowers the measured peak to about 1.5 nb and shifts it upward, is left out. The detector is a schematic barrel, and the surface shows \(d\sigma/d\Omega\) on a scale normalized at each energy.',
 r'ツリーレベルだけを扱い、結合定数を \(\alpha(M_Z)=1/128.9\)、\(\sin^2\theta_W=0.2312\) に固定し、ミューオンの質量は無視しています。入射ビームからの光子の放射は省いています。これは測定されるピークを約 1.5 nb に下げ、少し高い方へずらします。検出器は模式的な円筒で、曲面は各エネルギーで規格化した目盛りで \(d\sigma/d\Omega\) を示しています。',
 r'Why does the QED cross section for \(e^+e^-\to\mu^+\mu^-\) fall as \(1/s\)?',r'\(e^+e^-\to\mu^+\mu^-\) の QED の断面積が \(1/s\) のように減るのはなぜですか？',
 r'Far above the masses there is no other energy scale, and a cross section is an area, which in natural units is an inverse energy squared. The only possibility is \(\alpha^2/s\) times a number, and the diagram gives the number, \(4\pi/3\).',
 r'質量よりはるかに上では他のエネルギーのスケールがなく、断面積は面積で、自然単位ではエネルギーの 2 乗の逆数です。可能なのは \(\alpha^2/s\) に数を掛けたものだけで、図がその数 \(4\pi/3\) を与えます。',
 [p('rs',r'Collision energy \(\sqrt s\) (GeV)',r'衝突エネルギー \(\sqrt s\)（GeV）',10,140,0.1,58),p('th',r'Muon angle \(\theta\) (°)',r'ミューオンの角度 \(\theta\)（°）',0,180,1,50),c('ew','Exchange','交換',0,1,1,1,[['photon only','光子のみ'],['photon and Z','光子と Z']])]),
L('fd-mott','2. Rutherford and Mott scattering from one-photon exchange','2. 1 光子交換によるラザフォード散乱とモット散乱',
 r"""An electron passing a heavy nucleus exchanges one virtual photon with it. This time the photon is in the t channel: it carries no energy in the nucleus’s frame, only the momentum transfer \(\mathbf q\), with \(|\mathbf q|=2p\sin(\theta/2)\), and its propagator \(1/q^2\) is what makes small angles so likely.

Try: Drag the gold point to change the angle.

Squaring \(1/q^2\) gives \(1/\sin^4(\theta/2)\), and with the charges \(e\) and \(Ze\) at the two vertices the result for a spinless projectile is Rutherford’s formula, the same one he derived in 1911 from classical orbits. The electron has spin one half, and the Dirac spinors at the upper vertex add one more factor, \(1-\beta^2\sin^2(\theta/2)\), found by Mott in 1929.

Its origin is helicity: at high speed the photon’s coupling preserves the electron’s helicity, and a spin-one-half particle that turns round completely, \(\theta=180^\circ\), would have to reverse its spin along its path, which the exchange of a photon with a spinless nucleus cannot supply. So backscattering of fast electrons is forbidden, and at \(90^\circ\) a relativistic electron scatters half as often as Rutherford predicts. Hofstadter’s electron scattering experiments at Stanford in the 1950s measured nuclear sizes as the further fall below the Mott curve.""",
 r"""重い原子核のそばを通る電子は、原子核と仮想光子を 1 個交換します。今度の光子は t チャンネルにあります。原子核の系ではエネルギーを運ばず、運動量移行 \(\mathbf q\)、\(|\mathbf q|=2p\sin(\theta/2)\) だけを運び、その伝播関数 \(1/q^2\) が小さな角度を起こりやすくしています。

試す：金色の点をドラッグして角度を変えてください。

\(1/q^2\) を 2 乗すると \(1/\sin^4(\theta/2)\) となり、二つの頂点の電荷 \(e\) と \(Ze\) を合わせると、スピンのない入射粒子ではラザフォードの公式になります。1911 年に彼が古典的な軌道から導いたものと同じ式です。電子はスピン 1/2 をもち、上の頂点のディラックスピノルがもう一つの因子 \(1-\beta^2\sin^2(\theta/2)\) を加えます。1929 年にモットが見いだしたものです。

その起源はヘリシティです。高速では光子の結合は電子のヘリシティを保ちます。完全に向きを変える \(\theta=180^\circ\) のスピン 1/2 粒子は、進行方向に対するスピンを反転しなければなりませんが、スピンのない原子核との光子交換にはそれができません。そのため速い電子の後方散乱は禁止され、\(90^\circ\) では相対論的な電子はラザフォードの予言の半分しか散乱されません。1950 年代にスタンフォードでホフスタッターが行った電子散乱の実験は、モットの曲線からのさらなる減少として原子核の大きさを測りました。""",
 [('Rutherford scattering','ラザフォード散乱',r"\Bigl(\frac{d\sigma}{d\Omega}\Bigr)_{\rm R}=\Bigl(\frac{Z\alpha\hbar c}{2pc\,\beta}\Bigr)^2\frac{1}{\sin^4(\theta/2)}"),
  ('Mott scattering','モット散乱',r"\Bigl(\frac{d\sigma}{d\Omega}\Bigr)_{\rm Mott}=\Bigl(\frac{d\sigma}{d\Omega}\Bigr)_{\rm R}\bigl(1-\beta^2\sin^2\tfrac\theta2\bigr)"),
  ('Momentum transfer','運動量移行',r"|\mathbf q|=2p\sin\tfrac\theta2")],
 r'A 100 MeV electron has \(pc=100.5\) MeV and \(\beta=0.99999\). Off gold, \(Z=79\), at \(90^\circ\): \(Z\alpha\hbar c/2pc\beta\) \(=79\times197.3/(137.04\times201)\) \(=0.566\) fm, so Rutherford gives \(0.566^2/\sin^445^\circ=1.281\ \mathrm{fm^2/sr}=12.8\) mb/sr and Mott halves it to 6.41 mb/sr. The momentum transfer is \(2\times100.5\times\sin45^\circ=142\) MeV, a wavelength \(\hbar/q=1.39\) fm, smaller than the gold nucleus, which is why real data fall further still.',
 r'100 MeV の電子は \(pc=100.5\) MeV、\(\beta=0.99999\) です。金（\(Z=79\)）で \(90^\circ\) に散乱するとき、\(Z\alpha\hbar c/2pc\beta\) \(=79\times197.3/(137.04\times201)\) \(=0.566\) fm なので、ラザフォードの式は \(0.566^2/\sin^445^\circ=1.281\ \mathrm{fm^2/sr}=12.8\) mb/sr を与え、モットの因子がそれを半分の 6.41 mb/sr にします。運動量移行は \(2\times100.5\times\sin45^\circ=142\) MeV、波長 \(\hbar/q=1.39\) fm で、金の原子核より小さいので、実際のデータはさらに下がります。',
 r'The nucleus is a point charge with infinite mass, so its recoil, its size (the form factor) and its magnetic moment are left out, as are higher orders in \(Z\alpha\), which matter for heavy nuclei: the exact Mott series for gold differs from this first Born approximation by tens of percent at large angles. Screening by atomic electrons, which removes the divergence at small angles, is also left out.',
 r'原子核は質量が無限大の点電荷としているので、その反跳、大きさ（形状因子）、磁気モーメントは省いています。重い原子核で効く \(Z\alpha\) の高次の項も省いています。金についての厳密なモットの級数は、大きな角度では、この第 1 ボルン近似と数十パーセント異なります。小さな角度での発散を取り除く原子の電子による遮蔽も省いています。',
 r'Why does the Mott factor vanish at \(\theta=180^\circ\) only in the limit \(\beta\to1\)?',r'モットの因子が \(\theta=180^\circ\) で消えるのが \(\beta\to1\) の極限だけなのはなぜですか？',
 r'Helicity is conserved by the vector coupling only for massless fermions. A slower electron has a left- and a right-handed part mixed by its mass, so it can turn round with some probability, \(1-\beta^2\) at \(180^\circ\).',
 r'ベクトル結合によってヘリシティが保存されるのは、質量のないフェルミオンだけです。遅い電子では、左巻きの部分と右巻きの部分が質量によって混ざっているので、ある確率で向きを変えられます。\(180^\circ\) ではその確率は \(1-\beta^2\) です。',
 [p('lT',r'\(\log_{10}(T/\mathrm{MeV})\), electron kinetic energy',r'\(\log_{10}(T/\mathrm{MeV})\)、電子の運動エネルギー',-1.5,3,0.01,2),p('Z',r'Nuclear charge \(Z\)',r'原子核の電荷 \(Z\)',1,92,1,79),p('th',r'Scattering angle \(\theta\) (°)',r'散乱角 \(\theta\)（°）',10,180,1,90)]),
L('fd-compton','3. Compton scattering: two diagrams and the Klein-Nishina formula','3. コンプトン散乱：二つの図とクライン・仁科の公式',
 r"""A photon scattering off a free electron needs two diagrams at the lowest order. In one the electron absorbs the photon and later emits the outgoing one, an s-channel electron propagator with momentum \(p+k\); in the other it emits first and absorbs afterwards, a u-channel propagator with momentum \(p-k'\). Neither alone respects gauge invariance; their sum does, and squaring it gives the formula Klein and Nishina found in 1929.

Try: Drag the gold point to choose the energy, or press Play to raise the energy from the Thomson limit.

Kinematics alone fixes the energy of the scattered photon, \(E'=E/[1+(E/m_ec^2)(1-\cos\theta)]\), the shift Compton measured in 1923. The cross section then depends only on the ratio \(E'/E\). At low energy \(E'\approx E\) and the formula reduces to Thomson’s classical result, \(\tfrac12r_e^2(1+\cos^2\theta)\), symmetric front to back, with total \(\tfrac{8\pi}3r_e^2=0.665\) barn.

As the photon energy approaches the electron’s rest energy the scattered photons lose energy and the distribution leans forward, and the total cross section falls roughly as \(\ln(2E/m_ec^2)/E\). This is why gamma rays of around 1 MeV penetrate matter so well, and why a gamma-ray spectrometer shows a Compton edge: the largest energy a single scattering can give an electron, at \(\theta=180^\circ\). The polar plot shows \(d\sigma/d\Omega\) in each direction for a photon arriving from the left.""",
 r"""自由な電子による光子の散乱には、最低次で二つの図が必要です。一つでは電子が光子を吸収してから出ていく光子を放出し、運動量 \(p+k\) の s チャンネルの電子の伝播関数になります。もう一つでは電子が先に放出してから吸収し、運動量 \(p-k'\) の u チャンネルの伝播関数になります。どちらも単独ではゲージ不変性を満たさず、和が満たします。その 2 乗が、1929 年にクラインと仁科が見いだした公式です。

試す：金色の点をドラッグしてエネルギーを選ぶか、Play を押してトムソンの極限からエネルギーを上げてください。

散乱された光子のエネルギーは運動学だけで決まり、\(E'=E/[1+(E/m_ec^2)(1-\cos\theta)]\) です。1923 年にコンプトンが測定したずれです。断面積は比 \(E'/E\) だけによります。低エネルギーでは \(E'\approx E\) で、公式はトムソンの古典的な結果 \(\tfrac12r_e^2(1+\cos^2\theta)\) になります。前後に対称で、全断面積は \(\tfrac{8\pi}3r_e^2=0.665\) バーンです。

光子のエネルギーが電子の静止エネルギーに近づくと、散乱された光子はエネルギーを失い、分布は前へ傾き、全断面積はおよそ \(\ln(2E/m_ec^2)/E\) のように減ります。1 MeV 前後のガンマ線が物質をよく通り抜けるのはこのためで、ガンマ線のスペクトロメータがコンプトン端を示すのもこのためです。コンプトン端は、1 回の散乱で電子に与えられる最大のエネルギーで、\(\theta=180^\circ\) のときです。極座標の図は、左から来る光子について各方向の \(d\sigma/d\Omega\) を示します。""",
 [('Energy of the scattered photon','散乱光子のエネルギー',r"\begin{aligned}\frac{E'}{E}&=\frac{1}{1+\kappa(1-\cos\theta)}\\[4pt]\kappa&=\frac{E}{m_ec^2}\end{aligned}"),
  ('Klein–Nishina formula','クライン・仁科の公式',r"\frac{d\sigma}{d\Omega}=\frac{r_e^2}2\Bigl(\frac{E'}{E}\Bigr)^2\Bigl(\frac{E'}{E}+\frac{E}{E'}-\sin^2\theta\Bigr)"),
  ('Thomson cross section','トムソン断面積',r"\sigma_T=\frac{8\pi}3r_e^2"),
  ('Compton edge','コンプトン端',r"T_{\rm edge}=\frac{2\kappa}{1+2\kappa}E")],
 r'A 662 keV gamma ray from caesium-137 has \(\kappa=662/511=1.296\). Scattered through \(90^\circ\) it keeps \(662/2.296=288\) keV; scattered straight back it keeps \(662/3.591=184\) keV, so the Compton edge, the most a single scattering can give the electron, is at \(662-184=478\) keV. Its total Klein-Nishina cross section is 0.256 barn per electron, 0.385 of the Thomson value.',
 r'セシウム 137 の 662 keV のガンマ線では \(\kappa=662/511=1.296\) です。\(90^\circ\) に散乱されると \(662/2.296=288\) keV が残り、真後ろに散乱されると \(662/3.591=184\) keV が残ります。したがってコンプトン端、つまり 1 回の散乱で電子に与えられる最大のエネルギーは \(662-184=478\) keV にあります。クライン・仁科の全断面積は電子 1 個あたり 0.256 バーンで、トムソンの値の 0.385 です。',
 r'The electron is free and at rest; in atoms the binding of the electrons matters below about 10 keV and broadens the scattered line. The cross section is for unpolarized photons, averaged over the photon and electron spins. The diagrams are drawn with time running from left to right.',
 r'電子は自由で静止しているとしています。原子の中では、約 10 keV より下で電子の束縛が効き、散乱された線を広げます。断面積は偏光していない光子についてのもので、光子と電子のスピンについて平均しています。図は時間が左から右へ流れるように描いています。',
 r'Why does the Compton cross section reduce to the Thomson cross section at low energy?',r'コンプトン散乱の断面積が、低エネルギーでトムソン断面積になるのはなぜですか？',
 r"When the photon energy is far below \(m_ec^2\) the electron barely recoils, \(E'=E\), and it simply oscillates in the wave’s electric field and reradiates as a classical dipole, which is Thomson’s picture; the Klein-Nishina formula becomes \(\tfrac12r_e^2(1+\cos^2\theta)\).",
 r"光子のエネルギーが \(m_ec^2\) よりはるかに低いと、電子はほとんど反跳せず \(E'=E\) で、波の電場の中で振動して古典的な双極子として放射し直すだけです。これがトムソンの描像で、クライン・仁科の公式は \(\tfrac12r_e^2(1+\cos^2\theta)\) になります。",
 [p('lE',r'\(\log_{10}(E/\mathrm{keV})\), photon energy',r'\(\log_{10}(E/\mathrm{keV})\)、光子のエネルギー',0,4.5,0.01,2.82),p('th',r'Scattering angle \(\theta\) (°)',r'散乱角 \(\theta\)（°）',0,180,1,90)])])
