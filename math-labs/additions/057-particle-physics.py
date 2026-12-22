# Addition by hand: particle physics (exec'd by build.py). Lab 1 is 3D.
add_expansion('particle-physics','Particle physics: the Standard Model at a glance','素粒子物理：標準模型の概観',r"""Everything that has been seen in a particle collision is described by one theory: six quarks and six leptons, the force carriers that act between them, and the Higgs boson. Most of these particles live for far less than a billionth of a second, so nobody has ever watched one directly.

What is measured are the tracks and energy deposits of their decay products, and what is reconstructed from them is a quantity that does not depend on how the parent moved: its mass. The same habit of looking for what stays fixed organizes the whole subject.

Hadrons fall into patterns fixed by a symmetry among quarks, and the strengths of the forces change with energy in a way fixed by the particles that exist. These experiments rebuild a particle from its tracks in a detector, assemble hadrons from quarks, and follow the three gauge couplings from laboratory energies towards the scale where they nearly meet.""",r"""粒子の衝突でこれまでに観測されたものはすべて、一つの理論で記述されます。6 種類のクォークと 6 種類のレプトン、その間にはたらく力を伝える粒子、そしてヒッグス粒子です。これらの粒子のほとんどは 10 億分の 1 秒よりはるかに短い時間しか生きないので、直接見た人はいません。

測定されるのは崩壊で生じた粒子の飛跡とエネルギーの跡で、そこから再構成されるのは、親粒子がどう動いていたかによらない量、すなわち質量です。変わらないものを探すというこの習慣が、分野全体を整理しています。

ハドロンはクォークの間の対称性で決まる模様に並び、力の強さは、存在する粒子によって決まる仕方でエネルギーとともに変わります。ここでの実験では、検出器の中の飛跡から粒子を再構成し、クォークからハドロンを組み立て、三つのゲージ結合定数を実験室のエネルギーから、ほぼ一点に集まるスケールへ向かって追いかけます。""",'physics','Special relativity (energy and momentum), basic quantum mechanics, the Lorentz force','特殊相対性理論（エネルギーと運動量）、量子力学の基礎、ローレンツ力','S. Navas et al. (Particle Data Group) · Review of Particle Physics, Physical Review D 110, 030001 (2024)','https://pdg.lbl.gov/',[
L('invariant-mass','1. Invariant mass: rebuilding a particle from its tracks','1. 不変質量：飛跡から粒子を再構成する',
 r"""A short-lived particle decays into two charged particles at the center of a detector. A solenoid fills the tracker with a magnetic field along the beam, so each track is an arc of a circle whose radius gives its momentum across the field, \(p_T=0.3\,BR\) in GeV, tesla and meters. From the two momenta and the known masses of the daughters we form \(m^2=(E_1+E_2)^2-|\mathbf p_1+\mathbf p_2|^2\).

Try: Make the parent move faster and see that the reconstructed mass stays the same.

Energy and momentum are conserved in the decay and this combination is the same in every frame, so it equals the squared mass of the parent, however fast it moved and whichever way it broke up. Over many events the values pile into a peak at the parent’s mass, whose width is the natural width \(\Gamma=\hbar/\tau\) smeared by the precision of the tracker.""",
 r"""寿命の短い粒子が、検出器の中心で二つの荷電粒子に崩壊します。ソレノイドが飛跡検出器をビームに沿った磁場で満たしているので、それぞれの飛跡は円弧になり、その半径から磁場に垂直な運動量が \(p_T=0.3\,BR\)（GeV、テスラ、メートル）と分かります。二つの運動量と、娘粒子の既知の質量から \(m^2=(E_1+E_2)^2-|\mathbf p_1+\mathbf p_2|^2\) を作ります。

試す：親粒子をより速く動かし、再構成した質量が変わらないことを確かめてください。

崩壊ではエネルギーと運動量が保存し、この組み合わせはどの慣性系でも同じなので、親粒子がどれほど速く動いていても、どう壊れても、親粒子の質量の二乗に等しくなります。多くの事象を集めると、値は親粒子の質量のところに山を作ります。その幅は、自然幅 \(\Gamma=\hbar/\tau\) が飛跡検出器の精度でぼやけたものです。""",
 [('Invariant mass','不変質量',r"m^2=(E_1+E_2)^2-|\mathbf p_1+\mathbf p_2|^2"),
  ('Momentum in the rest frame','静止系での運動量',r"p^{*}=\sqrt{\tfrac14M^2-m_d^2}"),
  ('Energies in the laboratory','実験室系でのエネルギー',r"E_{1,2}=\gamma\bigl(\tfrac12M\pm\beta p^{*}\cos\theta^{*}\bigr)"),
  ('Radius of a track','飛跡の半径',r"R=\frac{p_T}{0.2998\,B}"),
  ('Sagitta of a track','飛跡のたわみ',r"s=\frac{0.3\,BL^2}{8p_T}"),
  ('Mean flight length','平均飛行距離',r"L=\beta\gamma c\tau")],
 r'A \(\rho^0\) of momentum 4 GeV decaying at \(\cos\theta^{*}=0.3\) gives pions of 2.597 and 1.478 GeV; their sum is \(\sqrt{4^2+0.775^2}=4.074\) GeV and the invariant mass is 0.775 GeV whatever the angle. A \(Z\) at rest gives two muons of 45.6 GeV: in a 2 T field their radius is 76 m, so across a 1.1 m tracker the track departs from a straight line by only \(0.3\times2\times1.1^2/(8\times45.6)=2.0\) mm. A \(K^0_S\) of 3 GeV flies \(\beta\gamma c\tau=(3/0.4976)\times2.68=16.2\) cm on average before its pions appear.',
 r'運動量 4 GeV の \(\rho^0\) が \(\cos\theta^{*}=0.3\) で崩壊すると、パイ中間子のエネルギーは 2.597 GeV と 1.478 GeV です。その和は \(\sqrt{4^2+0.775^2}=4.074\) GeV で、不変質量は角度によらず 0.775 GeV です。静止した \(Z\) は 45.6 GeV のミューオンを二つ出します。2 T の磁場ではその半径は 76 m なので、1.1 m の飛跡検出器を横切る間に飛跡が直線からずれるのは \(0.3\times2\times1.1^2/(8\times45.6)=2.0\) mm にすぎません。3 GeV の \(K^0_S\) は、パイ中間子が現れるまでに平均 \(\beta\gamma c\tau=(3/0.4976)\times2.68=16.2\) cm 飛びます。',
 r'The detector is a generic design, not a particular experiment, drawn with half of it removed; the decay is shown in the plane across the beam. The field is taken as uniform inside the solenoid and zero outside, so tracks are straight beyond it. Pions stop in the hadron calorimeter and muons pass through to the muon stations. The histogram uses a simple resolution model (a curvature term proportional to \(p_T/B\) and a constant scattering term), and backgrounds are left out.',
 r'検出器は特定の実験ではなく一般的な設計で、半分を取り除いて描いています。崩壊はビームに垂直な面内で示しています。磁場はソレノイドの内側で一様、外側ではゼロとしているので、飛跡はその外で直線です。パイ中間子はハドロンカロリメータで止まり、ミューオンは通り抜けてミューオン検出器に達します。ヒストグラムは単純な分解能のモデル（\(p_T/B\) に比例する曲率の項と一定の散乱の項）を使い、背景事象は省いています。',
 'Why is the invariant mass, rather than the energy, used to identify a decaying particle?','崩壊した粒子を特定するのに、エネルギーではなく不変質量を使うのはなぜですか？',
 r'The energies of the decay products depend on the parent’s speed and on the direction of the decay, so they differ from event to event. The invariant mass of the pair is the same in every frame and equals the parent’s mass, so all decays of the same particle land on the same value.',
 r'崩壊で生じた粒子のエネルギーは、親粒子の速さと崩壊の向きによって変わるので、事象ごとに異なります。対の不変質量はどの慣性系でも同じで親粒子の質量に等しいので、同じ粒子の崩壊はすべて同じ値に集まります。',
 [c('part','Decay','崩壊',0,3,1,0,[[r'\(\rho^0\to\pi^+\pi^-\)',r'\(\rho^0\to\pi^+\pi^-\)'],[r'\(K^0_S\to\pi^+\pi^-\)',r'\(K^0_S\to\pi^+\pi^-\)'],[r'\(J/\psi\to\mu^+\mu^-\)',r'\(J/\psi\to\mu^+\mu^-\)'],[r'\(Z\to\mu^+\mu^-\)',r'\(Z\to\mu^+\mu^-\)']]),p('p',r'Parent momentum \(p\) (GeV)',r'親粒子の運動量 \(p\)（GeV）',0,40,0.5,3),p('B',r'Magnetic field \(B\) (T)',r'磁場 \(B\)（T）',0.5,4,0.1,2),p('cth',r'Decay angle \(\cos\theta^{*}\)',r'崩壊角 \(\cos\theta^{*}\)',-1,1,0.02,0.3)]),
L('quark-model','2. The quark model: weights that add','2. クォーク模型：足し合わされるウェイト',
 r"""By 1960 dozens of strongly interacting particles were known. Plotted by two conserved labels, isospin \(I_3\) and hypercharge \(Y\), they fell into hexagons and triangles of eight and ten: the weight diagrams of the symmetry group SU(3). Gell-Mann and Zweig explained the patterns in 1964 with three constituents, the up, down and strange quarks, which form the smallest triangle.

Try: Combine quarks and antiquarks and watch the hadron land at the sum of their positions.

A baryon is three quarks and a meson is a quark with an antiquark, and the position of a hadron is simply the sum of its quarks’ positions. The electric charge follows from the position, \(Q=I_3+\tfrac12Y\). Within a pattern the masses are split almost entirely by the number of strange quarks, which is what allowed the tenth member of the decuplet to be predicted before it was seen.""",
 r"""1960 年までに、強い相互作用をする粒子が数十種類知られていました。保存する二つのラベル、アイソスピン \(I_3\) とハイパーチャージ \(Y\) で並べると、それらは 8 個の六角形と 10 個の三角形に収まりました。対称性の群 SU(3) のウェイト図です。1964 年、ゲルマンとツワイクは、最小の三角形をなす三つの構成要素、アップ、ダウン、ストレンジのクォークでこの模様を説明しました。

試す：クォークと反クォークを組み合わせ、ハドロンがそれらの位置の和に来る様子を見てください。

バリオンはクォーク三つ、中間子はクォークと反クォークで、ハドロンの位置はクォークの位置の和にすぎません。電荷は位置から \(Q=I_3+\tfrac12Y\) と決まります。一つの模様の中では、質量の違いはほとんどストレンジクォークの個数で決まります。十重項の 10 番目の粒子が、見つかる前に予言できたのはそのためです。""",
 [('Charge from position','位置から決まる電荷',r"\begin{aligned}Q&=I_3+\tfrac12Y\\Y&=B+S\end{aligned}"),
  ('Mesons and baryons','中間子とバリオン',r"\begin{aligned}3\otimes\bar3&=8\oplus1\\3\otimes3\otimes3&=10\oplus8\oplus8\oplus1\end{aligned}"),
  ('Masses in the octet','八重項の質量',r"2(m_N+m_\Xi)=3m_\Lambda+m_\Sigma"),
  ('Masses in the decuplet','十重項の質量',r"\begin{aligned}m_{\Omega}-m_{\Xi^{*}}&=m_{\Xi^{*}}-m_{\Sigma^{*}}\\&=m_{\Sigma^{*}}-m_{\Delta}\end{aligned}")],
 r'The proton is \(uud\): \(I_3=\tfrac12+\tfrac12-\tfrac12=\tfrac12\), \(Y=3\times\tfrac13=1\), so \(Q=\tfrac12+\tfrac12=1\). In the decuplet the steps are \(1384.6-1232=152.6\) and \(1533.4-1384.6=148.8\) MeV, so equal spacing puts the \(sss\) state at \(2\times1533.4-1384.6=1682\) MeV; the \(\Omega^-\) was found at 1672 MeV. In the octet \(2(m_N+m_\Xi)=4514\) MeV and \(3m_\Lambda+m_\Sigma=4540\) MeV, agreeing to 0.6%.',
 r'陽子は \(uud\) で、\(I_3=\tfrac12+\tfrac12-\tfrac12=\tfrac12\)、\(Y=3\times\tfrac13=1\) なので \(Q=\tfrac12+\tfrac12=1\) です。十重項では段の差が \(1384.6-1232=152.6\) MeV と \(1533.4-1384.6=148.8\) MeV なので、等間隔とすると \(sss\) の状態は \(2\times1533.4-1384.6=1682\) MeV になります。\(\Omega^-\) は 1672 MeV で見つかりました。八重項では \(2(m_N+m_\Xi)=4514\) MeV、\(3m_\Lambda+m_\Sigma=4540\) MeV で、0.6% の精度で一致します。',
 r'Only the three light flavors are shown; charm, bottom and top extend the scheme but the symmetry among them is badly broken by their masses. The neutral mesons at the center are mixtures of \(u\bar u\), \(d\bar d\) and \(s\bar s\), not single quark pairs. Isospin multiplets are averaged in the mass plots, and the \(\Delta\) mass is the nominal 1232 MeV.',
 r'ここで示しているのは軽い三つのフレーバーだけです。チャーム、ボトム、トップはこの枠組みを広げますが、質量のためにそれらの間の対称性は大きく破れています。中心にある中性の中間子は、単一のクォーク対ではなく \(u\bar u\)、\(d\bar d\)、\(s\bar s\) の混合です。質量の図ではアイソスピン多重項を平均し、\(\Delta\) の質量は公称値の 1232 MeV としています。',
 'Why is there no baryon made of three up quarks in the octet that contains the proton?','陽子を含む八重項に、アップクォーク三つからなるバリオンがないのはなぜですか？',
 r'Three identical quarks can only be in a flavor state that is symmetric under exchange. The symmetric states of three quarks form the decuplet, with spin three-halves; the octet’s states have mixed symmetry and need at least two different flavors. So \(uuu\) appears only as the \(\Delta^{++}\).',
 r'同じクォーク三つは、入れ替えについて対称なフレーバー状態にしかなれません。クォーク三つの対称な状態はスピン 3/2 の十重項をなし、八重項の状態は混合対称で、少なくとも二種類のフレーバーを必要とします。そのため \(uuu\) は \(\Delta^{++}\) としてだけ現れます。',
 [c('mult','Multiplet','多重項',0,2,1,1,[['mesons','中間子'],['baryon octet','バリオン八重項'],['baryon decuplet','バリオン十重項']]),c('q1',r'Quark \(q_1\)',r'クォーク \(q_1\)',0,2,1,0,[[r'\(u\)',r'\(u\)'],[r'\(d\)',r'\(d\)'],[r'\(s\)',r'\(s\)']]),c('q2',r'Quark \(q_2\)',r'クォーク \(q_2\)',0,2,1,0,[[r'\(u\)',r'\(u\)'],[r'\(d\)',r'\(d\)'],[r'\(s\)',r'\(s\)']]),c('q3',r'Quark \(q_3\)',r'クォーク \(q_3\)',0,2,1,1,[[r'\(u\)',r'\(u\)'],[r'\(d\)',r'\(d\)'],[r'\(s\)',r'\(s\)']])]),
L('running-couplings','3. Running couplings: forces that change with energy','3. 走る結合定数：エネルギーで変わる力',
 r"""The strength of a force is not a fixed number. A charge is surrounded by virtual particles that screen or enhance it, so the coupling measured depends on the energy of the probe. At one loop the inverse coupling changes linearly with the logarithm of the energy, with a slope set by counting the particles that carry the charge.

Try: Follow the three lines upward from laboratory energies and see how nearly they meet.

For electromagnetism the slope makes the force slowly stronger at high energy. For the strong force the gluons, which carry color themselves, outweigh the quarks and reverse the sign: the coupling falls at high energy, asymptotic freedom, and grows at low energy until quarks are confined. Extended over fourteen powers of ten, the three gauge couplings of the Standard Model come close to a single value.""",
 r"""力の強さは決まった数ではありません。電荷のまわりには仮想粒子があって、電荷を遮蔽したり強めたりするので、測定される結合定数は探る側のエネルギーによって変わります。1 ループでは、結合定数の逆数はエネルギーの対数に対して直線的に変わり、その傾きは、その電荷をもつ粒子を数えることで決まります。

試す：三本の線を実験室のエネルギーから上へたどり、どれだけ一点に近づくかを見てください。

電磁気力では、この傾きによって力は高エネルギーでゆっくり強くなります。強い力では、自分自身が色をもつグルーオンの寄与がクォークを上回り、符号が逆になります。結合は高エネルギーで弱くなり（漸近的自由性）、低エネルギーではクォークが閉じ込められるまで強くなります。10 の 14 乗にわたって延長すると、標準模型の三つのゲージ結合定数は一つの値に近づきます。""",
 [('Running at one loop','1 ループでの変化',r"\frac{1}{\alpha_i(\mu)}=\frac{1}{\alpha_i(M_Z)}-\frac{b_i}{2\pi}\ln\frac{\mu}{M_Z}"),
  ('Slope of the strong force','強い力の傾き',r"b_3=-\bigl(11-\tfrac23n_f\bigr)"),
  ('Standard Model slopes','標準模型の傾き',r"(b_1,b_2,b_3)_{\rm SM}=\bigl(\tfrac{41}{10},-\tfrac{19}{6},-7\bigr)"),
  ('Strong coupling','強い結合定数',r"\begin{aligned}\alpha_s(Q)&=\frac{2\pi}{b_0\ln(Q/\Lambda)}\\b_0&=11-\tfrac23n_f\end{aligned}")],
 r'With \(\alpha_s(M_Z)=0.118\) and five flavors, \(b_0=23/3\) and \(1/\alpha_s(10\ \mathrm{GeV})=8.475+\tfrac{23}{6\pi}\ln(10/91.19)=5.78\), so \(\alpha_s=0.173\); at 1 TeV it has fallen to 0.088, and the one-loop formula diverges at \(\Lambda=88\) MeV. At \(M_Z\) the inverse couplings are 59.0, 29.6 and 8.5. In the Standard Model the pairs meet at \(10^{13.0}\), \(10^{14.4}\) and \(10^{17.0}\) GeV; with supersymmetric partners at 1 TeV all three meet between \(10^{16.0}\) and \(10^{16.4}\) GeV, at \(1/\alpha\approx26\).',
 r'\(\alpha_s(M_Z)=0.118\)、フレーバー数 5 のとき、\(b_0=23/3\) で、\(1/\alpha_s(10\ \mathrm{GeV})=8.475+\tfrac{23}{6\pi}\ln(10/91.19)=5.78\) なので \(\alpha_s=0.173\) です。1 TeV では 0.088 まで下がり、1 ループの式は \(\Lambda=88\) MeV で発散します。\(M_Z\) での結合定数の逆数は 59.0、29.6、8.5 です。標準模型では、二本ずつの交点は \(10^{13.0}\)、\(10^{14.4}\)、\(10^{17.0}\) GeV にあります。超対称パートナーを 1 TeV に置くと、三本とも \(10^{16.0}\) から \(10^{16.4}\) GeV の間、\(1/\alpha\approx26\) で交わります。',
 r'These are one-loop formulas with a fixed number of flavors and no threshold effects, so they are only a guide: precise work uses four or five loops and changes \(n_f\) at each quark mass, which raises the low-energy values. Supersymmetric partners have not been observed; the second curve shows what they would do, not what is known to happen. Whether the couplings unify at all is an open question.',
 r'ここで使っているのは、フレーバー数を固定し、しきい値の効果を入れない 1 ループの式なので、目安にすぎません。精密な計算では 4 ループや 5 ループを使い、クォークの質量ごとに \(n_f\) を変えるので、低エネルギーでの値は大きくなります。超対称パートナーは観測されていません。二つ目の曲線は、もし存在すればどうなるかを示すもので、実際に起こると分かっていることではありません。結合定数が本当に統一されるのかどうかは、未解決の問題です。',
 'Why does the strong force get weaker at high energies when electromagnetism gets stronger?','電磁気力は高エネルギーで強くなるのに、強い力が弱くなるのはなぜですか？',
 r'Virtual pairs of charged particles screen an electric charge, so probing closer sees more of it. Quark pairs screen color in the same way, but gluons carry color too and their effect is the opposite and larger: with fewer than seventeen flavors the net result is anti-screening, and the coupling shrinks at short distances.',
 r'荷電粒子の仮想的な対は電荷を遮蔽するので、近くから探るほど電荷は大きく見えます。クォークの対も同じように色を遮蔽しますが、グルーオンも色をもち、その効果は逆向きでより大きいのです。フレーバーが 17 より少なければ、全体として反遮蔽になり、短い距離で結合は小さくなります。',
 [p('lq',r'\(\log_{10}Q\) (GeV)',r'\(\log_{10}Q\)（GeV）',0,3.3,0.02,1),p('nf',r'Quark flavors \(n_f\)',r'クォークのフレーバー数 \(n_f\)',0,18,1,5),c('model','Particle content','粒子の内容',0,1,1,0,[['Standard Model','標準模型'],['with supersymmetric partners','超対称パートナーあり']]),p('ms',r'\(\log_{10}M_{\rm SUSY}\) (GeV)',r'\(\log_{10}M_{\rm SUSY}\)（GeV）',2.5,6,0.1,3)])])
