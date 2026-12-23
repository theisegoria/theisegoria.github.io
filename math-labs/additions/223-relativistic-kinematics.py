# Addition by hand: relativistic kinematics (exec'd by build.py). Lab 1 is 3D.
add_expansion('relativistic-kinematics','Relativistic kinematics: four-momentum, collisions and decays','相対論的運動学：4元運動量・衝突・崩壊',r'In particle physics almost every question about what can happen in a collision or a decay is answered before any force is considered, by energy and momentum conservation and by the one combination of them that all observers agree on, the invariant mass \(p^2=E^2-|\mathbf p|^2\) (with \(c=1\)). It decides which reactions are possible at a given beam energy, which directions the products can take, and how the mass of a short-lived particle can be read off from what it decays into. These experiments follow a two-body decay from the parent’s rest frame into the laboratory, where the sphere of possible momenta becomes an ellipsoid, compare the beam energy needed to make new particles on a fixed target with that needed in a collider, and fill the Dalitz plot of a three-body decay, where phase space is flat and every structure is a sign of the forces at work.',r'素粒子物理学では、衝突や崩壊で何が起こりうるかについてのほとんどの問いは、力を考える前に、エネルギーと運動量の保存、そしてそれらの組み合わせのうち観測者全員が一致する唯一のもの、不変質量 \(p^2=E^2-|\mathbf p|^2\)（\(c=1\)）によって答えられます。それは、あるビームエネルギーでどの反応が可能か、生成物がどの向きに進めるか、短命な粒子の質量をその崩壊生成物からどう読み取るかを決めます。ここでの実験では、2 体崩壊を親粒子の静止系から実験室系へと追い、可能な運動量の球面が楕円体になる様子を見て、新しい粒子を作るのに必要なビームのエネルギーを固定標的と衝突型加速器で比べ、3 体崩壊のダリッツプロットを満たします。そこでは位相空間が平らで、どんな構造もはたらいている力のしるしです。','physics','Special relativity: Lorentz transformations, energy and momentum, and vectors','特殊相対論：ローレンツ変換、エネルギーと運動量、ベクトル','Particle Data Group · Review of Particle Physics, Kinematics','https://pdg.lbl.gov/2024/reviews/rpp2024-rev-kinematics.pdf',[
L('two-body-decay','1. Two-body decay in the rest frame and the lab','1. 静止系と実験室系での 2 体崩壊',
 r"""A particle of mass \(M\) at rest that decays into two particles has no choice about their momenta except direction. Energy and momentum conservation fix both magnitudes: the daughters fly apart back to back with \(p^*=\sqrt{\lambda(M^2,m_1^2,m_2^2)}/2M\), where \(\lambda(a,b,c)=a^2+b^2+c^2-2ab-2ac-2bc\), and with energies \(E_1^*=(M^2+m_1^2-m_2^2)/2M\). For \(\pi^+\to\mu^+\nu_\mu\) the muon always has 29.8 MeV/c, which is why the muon tracks from stopped pions all have the same length.

Try: Compare the sphere of momenta in the rest frame with the ellipsoid in the lab, and see whether it still encloses the origin.

Now let the parent move with velocity \(\beta\) along \(x\). A Lorentz boost changes the momentum along \(x\) and the energy but leaves the transverse momentum alone, so the rest-frame sphere of possible momenta, radius \(p^*\), becomes an ellipsoid: stretched by \(\gamma\) along the flight direction and pushed forward by \(\gamma\beta E^*\).

Whether a daughter can go backward depends on whether the ellipsoid still encloses the origin, which happens when the daughter’s speed in the rest frame exceeds the parent’s speed in the lab. If it does not, there is a largest lab angle, \(\sin\theta_{\max}=\beta^*\gamma^*/\beta\gamma\), and every product is folded into a forward cone. Through all of this one thing does not change: the invariant mass of the two daughters, computed from their lab energies and momenta, is exactly the mass of the parent.""",
 r"""静止した質量 \(M\) の粒子が 2 つの粒子に崩壊するとき、その運動量について選べるのは向きだけです。エネルギーと運動量の保存が両方の大きさを決めます。娘粒子は \(p^*=\sqrt{\lambda(M^2,m_1^2,m_2^2)}/2M\)（ただし \(\lambda(a,b,c)=a^2+b^2+c^2-2ab-2ac-2bc\)）で背中合わせに飛び去り、エネルギーは \(E_1^*=(M^2+m_1^2-m_2^2)/2M\) です。\(\pi^+\to\mu^+\nu_\mu\) ではミューオンは常に 29.8 MeV/c をもちます。止まったパイ中間子からのミューオンの飛跡がどれも同じ長さなのはそのためです。

試す：静止系での運動量の球と実験室系での楕円体を比べ、楕円体がまだ原点を囲んでいるかを確かめてください。

次に、親粒子が \(x\) 方向に速度 \(\beta\) で動くとします。ローレンツブーストは \(x\) 方向の運動量とエネルギーを変えますが、横向きの運動量は変えないので、可能な運動量がなす半径 \(p^*\) の静止系での球面は楕円体になります。飛行方向に \(\gamma\) 倍に引き伸ばされ、\(\gamma\beta E^*\) だけ前に押し出されます。

娘粒子が後ろへ進めるかどうかは、楕円体がまだ原点を囲んでいるかどうかで決まり、それは静止系での娘粒子の速さが実験室系での親粒子の速さを超えるときです。そうでなければ実験室系での最大の角度 \(\sin\theta_{\max}=\beta^*\gamma^*/\beta\gamma\) があり、すべての生成物が前方の円錐の中に折りたたまれます。このすべてを通じて、変わらないものが一つあります。実験室系でのエネルギーと運動量から計算した 2 つの娘粒子の不変質量は、ちょうど親粒子の質量です。""",
 [('Momentum in the rest frame','静止系での運動量',r"p^*=\frac{\sqrt{\lambda(M^2,m_1^2,m_2^2)}}{2M}"),
  ('Boost to the lab','実験室系へのブースト',r"\begin{aligned}E&=\gamma\bigl(E^*+\beta p^*\cos\theta^*\bigr)\\p_x&=\gamma\bigl(p^*\cos\theta^*+\beta E^*\bigr)\\p_\perp&=p^*\sin\theta^*\end{aligned}"),
  ('Invariant mass','不変質量',r"(p_1+p_2)^2=M^2")],
 r'A \(\Lambda\) of momentum 1 GeV/c has \(\gamma=1.343\) and \(\beta=0.667\); it decays to \(p\pi^-\) with \(p^*=100.6\) MeV/c. If the proton goes off at \(\theta^*=60^\circ\) in the \(\Lambda\) frame, in the lab it has 1.312 GeV at \(5.4^\circ\) and the pion 0.186 GeV at \(45.1^\circ\). The proton is slow in the rest frame, \(\beta^*=0.107\), so it never leaves a cone of \(6.9^\circ\); the pion, with \(\beta^*=0.585\), is held within \(53.5^\circ\). The pair’s invariant mass is 1115.68 MeV for every decay direction.',
 r'運動量 1 GeV/c の \(\Lambda\) は \(\gamma=1.343\)、\(\beta=0.667\) で、\(p^*=100.6\) MeV/c で \(p\pi^-\) に崩壊します。陽子が \(\Lambda\) の静止系で \(\theta^*=60^\circ\) の向きに出ると、実験室系では陽子は \(5.4^\circ\) の向きに 1.312 GeV を、パイ中間子は \(45.1^\circ\) の向きに 0.186 GeV をもちます。陽子は静止系で遅く（\(\beta^*=0.107\)）、\(6.9^\circ\) の円錐から出ることはありません。\(\beta^*=0.585\) のパイ中間子は \(53.5^\circ\) 以内にとどまります。組の不変質量は、崩壊の向きにかかわらず 1115.68 MeV です。',
 r'Masses are from the Review of Particle Physics; widths, spins and polarization are ignored, so the decay direction in the rest frame is a free choice rather than a distribution. The momentum space is drawn to scale, with the same scale on all three axes.',
 r'質量は Review of Particle Physics の値です。崩壊幅、スピン、偏極は無視しているので、静止系での崩壊の向きは分布ではなく自由に選べます。運動量空間は 3 つの軸に同じ縮尺をとり、正しい比率で描いています。',
 'Why can every decay product of a fast enough parent only go forward?','十分に速い親粒子の崩壊生成物が、前にしか進めないのはなぜですか？',
 r'The boost shifts the rest-frame sphere of momenta forward by \(\gamma\beta E^*\) while stretching it only to \(\gamma p^*\) along the flight direction. Once \(\beta E^*>p^*\), that is \(\beta>\beta^*\), the whole ellipsoid lies at positive \(p_x\).',
 r'ブーストは静止系での運動量の球面を \(\gamma\beta E^*\) だけ前にずらしますが、飛行方向には \(\gamma p^*\) にしか引き伸ばしません。\(\beta E^*>p^*\)、つまり \(\beta>\beta^*\) になると、楕円体全体が正の \(p_x\) にあります。',
 [c('dec','Decay','崩壊',0,3,1,0,[[r'\(\Lambda\to p\pi^-\)',r'\(\Lambda\to p\pi^-\)'],[r'\(\pi^+\to\mu^+\nu_\mu\)',r'\(\pi^+\to\mu^+\nu_\mu\)'],[r'\(K^+\to\mu^+\nu_\mu\)',r'\(K^+\to\mu^+\nu_\mu\)'],[r'\(D^0\to K^-\pi^+\)',r'\(D^0\to K^-\pi^+\)']]),p('p',r'Parent momentum \(P\) (GeV)',r'親粒子の運動量 \(P\)（GeV）',0,5,0.01,1),p('ts',r'Rest-frame angle \(\theta^*\) (°)',r'静止系での角度 \(\theta^*\)（°）',0,180,1,60),p('ps',r'Azimuth \(\varphi^*\) (°)',r'方位角 \(\varphi^*\)（°）',-180,180,1,90)]),
L('threshold-energy','2. Threshold energy: fixed target against colliding beams','2. しきい値エネルギー：固定標的と衝突ビーム',
 r"""To create new particles, a collision must supply their rest energy in a frame where they can be made at rest, the center-of-momentum frame. The energy available there is \(\sqrt s\), the invariant mass of the incoming pair, and the reaction is possible only when \(\sqrt s\ge\sum m_f\).

Try: Choose a reaction and slide the beam energy.

For a beam of energy \(E\) on a target at rest, \(s=m_a^2+m_b^2+2Em_b\): the available energy grows only as the square root of the beam energy, because conservation of momentum forces the products to carry the beam’s momentum forward, and the energy of that motion is not available for making mass. In a collider with two equal beams meeting head on the total momentum is zero, \(s=4E^2\), and all of the energy can become new mass.

The difference is dramatic. Producing antiprotons in proton collisions, \(pp\to ppp\bar p\), needs \(\sqrt s=4m_p\): on a fixed target a beam of kinetic energy \(6m_pc^2=5.63\) GeV, against 0.94 GeV of kinetic energy per beam in a collider. The Bevatron at Berkeley was built to just above this threshold, and the antiproton was found there in 1955. For a Z boson made from electrons the ratio is nearly two hundred thousand.""",
 r"""新しい粒子を作るには、それらを静止して作れる系、つまり運動量中心系で、その静止エネルギーを衝突が供給しなければなりません。そこで使えるエネルギーは入射する組の不変質量 \(\sqrt s\) で、反応が可能なのは \(\sqrt s\ge\sum m_f\) のときだけです。

試す：反応を選び、ビームのエネルギーを動かしてください。

静止した標的にエネルギー \(E\) のビームを当てると \(s=m_a^2+m_b^2+2Em_b\) で、使えるエネルギーはビームのエネルギーの平方根にしか比例しません。運動量の保存によって生成物はビームの運動量を前に運ばなければならず、その運動のエネルギーは質量を作るのに使えないからです。2 本の等しいビームを正面衝突させる衝突型加速器では、全運動量はゼロで \(s=4E^2\) となり、エネルギー全部を新しい質量にできます。

違いは劇的です。陽子どうしの衝突で反陽子を作る \(pp\to ppp\bar p\) には \(\sqrt s=4m_p\) が必要です。固定標的では運動エネルギー \(6m_pc^2=5.63\) GeV のビームが必要ですが、衝突型加速器では各ビームに 0.94 GeV の運動エネルギーがあれば足ります。バークレーのベバトロンはこのしきい値のすぐ上に作られ、1955 年にそこで反陽子が見つかりました。電子から Z ボソンを作る場合、比は 20 万倍近くになります。""",
 [('Energy available squared','使えるエネルギーの 2 乗',r"s=(p_a+p_b)^2"),
  ('Fixed target','固定標的',r"s_{\rm fixed}=m_a^2+m_b^2+2E\,m_b"),
  ('Collider','衝突型加速器',r"s_{\rm collider}=4E^2"),
  ('Threshold on a fixed target','固定標的でのしきい値',r"E_{\rm th}^{\rm fixed}=\frac{\bigl(\sum m_f\bigr)^2-m_a^2-m_b^2}{2m_b}")],
 r'For \(pp\to ppp\bar p\): \(\sum m_f=4\times0.93827=3.753\) GeV, so \(E_{\rm th}=(16-2)m_p^2/2m_p=7m_p=6.568\) GeV, a kinetic energy of \(6m_p=5.63\) GeV. Two colliding proton beams need only \(2m_p=1.877\) GeV each, 3.5 times less. For \(e^+e^-\to Z\) the fixed-target threshold is \(M_Z^2/2m_e=8.1\times10^{6}\) GeV, about 8 PeV, while LEP made Z bosons with two beams of 45.6 GeV.',
 r'\(pp\to ppp\bar p\) では \(\sum m_f=4\times0.93827=3.753\) GeV なので、\(E_{\rm th}=(16-2)m_p^2/2m_p=7m_p=6.568\) GeV で、運動エネルギーにして \(6m_p=5.63\) GeV です。陽子ビームを 2 本ぶつけるなら、各 \(2m_p=1.877\) GeV で足り、3.5 分の 1 です。\(e^+e^-\to Z\) では固定標的のしきい値は \(M_Z^2/2m_e=8.1\times10^{6}\) GeV、約 8 PeV ですが、LEP は 45.6 GeV のビーム 2 本で Z ボソンを作りました。',
 r'Beam energies are total energies, including rest energy. The collider is taken symmetric, with equal particles and equal energies; for unequal beams \(s=m_a^2+m_b^2+2(E_aE_b+p_ap_b)\). Threshold means the products could just be made at rest in the center-of-momentum frame; real cross sections near threshold are tiny, and binding of target nucleons, the Fermi motion used at the Bevatron, lowers the effective threshold a little.',
 r'ビームのエネルギーは静止エネルギーを含む全エネルギーです。衝突型加速器は、同じ粒子、同じエネルギーの対称なものとしています。等しくないビームでは \(s=m_a^2+m_b^2+2(E_aE_b+p_ap_b)\) です。しきい値とは、運動量中心系で生成物がちょうど静止して作れることを意味します。しきい値近くの実際の断面積はとても小さく、標的の核子の束縛、つまりベバトロンで利用されたフェルミ運動によって、実効的なしきい値は少し下がります。',
 'Why does doubling the beam energy on a fixed target raise the available energy by only about forty percent?','固定標的でビームのエネルギーを 2 倍にしても、使えるエネルギーが約 40 % しか増えないのはなぜですか？',
 r'At high energy \(s\approx2Em_b\), so \(\sqrt s\) grows as \(\sqrt E\), and \(\sqrt2=1.41\). The rest of the beam energy goes into moving the center of mass forward.',
 r'高エネルギーでは \(s\approx2Em_b\) なので、\(\sqrt s\) は \(\sqrt E\) に比例し、\(\sqrt2=1.41\) だからです。ビームのエネルギーの残りは、重心を前に動かすのに使われます。',
 [c('rx','Reaction','反応',0,3,1,0,[[r'\(pp\to ppp\bar p\)',r'\(pp\to ppp\bar p\)'],[r'\(pp\to pp\pi^0\)',r'\(pp\to pp\pi^0\)'],[r'\(\pi^-p\to K^0\Lambda\)',r'\(\pi^-p\to K^0\Lambda\)'],[r'\(e^+e^-\to Z\)',r'\(e^+e^-\to Z\)']]),p('logE',r'Beam energy \(\log_{10}(E/\mathrm{GeV})\)',r'ビームのエネルギー \(\log_{10}(E/\mathrm{GeV})\)',-3,8,0.01,0.8)]),
L('dalitz-plot','3. The Dalitz plot of a three-body decay','3. 3 体崩壊のダリッツプロット',
 r"""A decay into three particles has more freedom than a decay into two: the energies are no longer fixed. In the parent’s rest frame the three momenta lie in a plane and sum to zero, and once the overall orientation is set aside, two numbers describe the whole event. Richard Dalitz chose two invariant masses squared, here \(m^2_{K\pi_a}\) and \(m^2_{K\pi_b}\) for \(D^+\to K^-\pi^+\pi^+\); the third follows from \(m_{12}^2+m_{13}^2+m_{23}^2=M^2+m_1^2+m_2^2+m_3^2\).

Try: Fill the plot with simulated decays, change the share that goes through the resonance, and drag a point to see the triangle of momenta it stands for, collapsing to a line on the boundary.

The allowed region is bounded by the configurations in which all three momenta are collinear, and it has a remarkable property: the density of states, the phase space, is uniform in these variables. If the three products did not interact at all, the decays would scatter evenly over the region.

Any structure is therefore dynamics. A short-lived resonance in one pair, such as the \(K^*(892)\) decaying to \(K\pi\), concentrates events in a band at its mass squared; interference between resonances makes the bands uneven; the spin of the resonance shows as a pattern along the band.""",
 r"""3 つの粒子への崩壊には、2 つへの崩壊より多くの自由度があります。エネルギーはもはや決まっていません。親粒子の静止系では 3 つの運動量は一つの平面にあり、和はゼロです。全体の向きを除けば、2 つの数で事象全体が記述できます。リチャード・ダリッツは 2 つの不変質量の 2 乗を選びました。\(D^+\to K^-\pi^+\pi^+\) では \(m^2_{K\pi_a}\) と \(m^2_{K\pi_b}\) で、3 つ目は \(m_{12}^2+m_{13}^2+m_{23}^2=M^2+m_1^2+m_2^2+m_3^2\) から決まります。

試す：シミュレーションした崩壊でプロットを満たし、共鳴を経由する割合を変え、点をドラッグして、それが表す運動量の三角形を見てください。境界では三角形は一直線につぶれます。

許される領域の境界は 3 つの運動量がすべて一直線になる配置で、この領域には注目すべき性質があります。状態の密度、つまり位相空間が、これらの変数について一様なのです。3 つの生成物がまったく相互作用しなければ、崩壊は領域の上に一様に散らばります。

したがって、どんな構造も力学によるものです。\(K\pi\) に崩壊する \(K^*(892)\) のような、ある組の短命な共鳴は、その質量の 2 乗のところの帯に事象を集めます。共鳴どうしの干渉は帯を不均一にし、共鳴のスピンは帯に沿った模様として現れます。""",
 [('Mass of a pair','二つの粒子の不変質量',r"m_{ij}^2=(p_i+p_j)^2"),
  ('Sum of the three','三つの和',r"\begin{aligned}&m_{12}^2+m_{13}^2+m_{23}^2\\&\quad=M^2+m_1^2+m_2^2+m_3^2\end{aligned}"),
  ('Decay rate over the plot','プロット上の崩壊率',r"d\Gamma=\frac{|\mathcal M|^2}{256\pi^3M^3}\,dm_{12}^2\,dm_{13}^2")],
 r'For \(D^+\to K^-\pi^+\pi^+\) (\(M=1.86966\) GeV) the invariant masses squared sum to \(3.7783\ \mathrm{GeV^2}\) and each \(m^2_{K\pi}\) runs from \((m_K+m_\pi)^2=0.401\) to \((M-m_\pi)^2=2.993\ \mathrm{GeV^2}\). At \(m^2_{K\pi_a}=0.8\) and \(m^2_{K\pi_b}=1.5\ \mathrm{GeV^2}\), \(m_{\pi\pi}=\sqrt{1.4783}=1.216\) GeV, and the rest-frame momenta are 0.349 GeV for the kaon, 0.521 and 0.713 GeV for the pions, closing into a triangle. The \(K^*(892)\) band sits at \(0.892^2=0.795\ \mathrm{GeV^2}\) in both variables.',
 r'\(D^+\to K^-\pi^+\pi^+\)（\(M=1.86966\) GeV）では、不変質量の 2 乗の和は \(3.7783\ \mathrm{GeV^2}\) で、各 \(m^2_{K\pi}\) は \((m_K+m_\pi)^2=0.401\) から \((M-m_\pi)^2=2.993\ \mathrm{GeV^2}\) まで動きます。\(m^2_{K\pi_a}=0.8\)、\(m^2_{K\pi_b}=1.5\ \mathrm{GeV^2}\) では \(m_{\pi\pi}=\sqrt{1.4783}=1.216\) GeV で、静止系での運動量はケイオンが 0.349 GeV、パイ中間子が 0.521 GeV と 0.713 GeV で、三角形を閉じます。\(K^*(892)\) の帯は、両方の変数で \(0.892^2=0.795\ \mathrm{GeV^2}\) にあります。',
 r'The events are simulated: uniform phase space plus a share of \(K^*(892)\) drawn as a simple Breit–Wigner band in each \(K\pi\) pair, with no spin pattern and no interference, so the picture is cleaner than real data. The real \(D^+\to K^-\pi^+\pi^+\) Dalitz plot is dominated by broad \(K\pi\) S-wave structure as well as the \(K^*(892)\).',
 r'事象はシミュレーションです。一様な位相空間に、各 \(K\pi\) の組での単純なブライト・ウィグナー型の帯として \(K^*(892)\) の分を加えたもので、スピンによる模様も干渉もないので、実際のデータよりきれいな図になっています。実際の \(D^+\to K^-\pi^+\pi^+\) のダリッツプロットでは、\(K^*(892)\) に加えて、幅の広い \(K\pi\) の S 波の構造が大きな割合を占めます。',
 'Why does a decay with no forces between its products fill the Dalitz plot uniformly?','生成物の間に力がはたらかない崩壊が、ダリッツプロットを一様に満たすのはなぜですか？',
 r'The three-body phase space element, written in two invariant masses squared, is a constant times \(dm_{12}^2\,dm_{13}^2\). With a constant matrix element every allowed point is equally likely.',
 r'3 体の位相空間の要素を 2 つの不変質量の 2 乗で書くと、定数かける \(dm_{12}^2\,dm_{13}^2\) になります。行列要素が一定なら、許されるどの点も同じ確からしさです。',
 [p('res',r'Share through \(K^*(892)\)',r'\(K^*(892)\) を経由する割合',0,1,0.05,0.8),p('nev','Decays','崩壊の数',200,3000,100,1500),p('x',r'\(m^2_{K\pi_a}\) (GeV\(^2\))',r'\(m^2_{K\pi_a}\)（GeV\(^2\)）',0.4,3,0.001,0.8),p('y',r'\(m^2_{K\pi_b}\) (GeV\(^2\))',r'\(m^2_{K\pi_b}\)（GeV\(^2\)）',0.4,3,0.001,1.5)])])
