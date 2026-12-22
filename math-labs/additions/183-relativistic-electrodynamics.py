# Addition by hand: relativistic electrodynamics (exec'd by build.py). All three labs are 3D.
add_expansion('relativistic-electrodynamics','Relativistic electrodynamics: the field tensor and moving charges','相対論的電磁気学：場のテンソルと運動する電荷',r"""Electric and magnetic fields are not two things but one, the electromagnetic field tensor \(F^{\mu\nu}\), and how it splits into \(\mathbf E\) and \(\mathbf B\) depends on who is looking. Maxwell's equations were relativistic before relativity: the speed \(c=1/\sqrt{\mu_0\varepsilon_0}\) they predict is the same in every inertial frame, and Einstein's 1905 paper on the electrodynamics of moving bodies opens with a magnet and a coil whose induced current depends only on their relative motion, although the textbook account calls it a magnetic force in one frame and an electric force in the other.

In four-vector language the potentials form \(A^\mu=(\phi/c,\mathbf A)\), the fields are the antisymmetric tensor \(F^{\mu\nu}=\partial^\mu A^\nu-\partial^\nu A^\mu\), with \(E_i/c\) in its time row and \(B_k\) in its space block, and Maxwell's equations become two lines, \(\partial_\mu F^{\mu\nu}=\mu_0J^\nu\) and \(\partial_{[\lambda}F_{\mu\nu]}=0\). Under a boost \(F\) transforms as a tensor, \(F'=\Lambda F\Lambda^{\mathsf T}\): the field components along the motion are unchanged and the transverse ones mix, \(\mathbf E'_\perp=\gamma(\mathbf E+\mathbf v\times\mathbf B)_\perp\) and \(\mathbf B'_\perp=\gamma(\mathbf B-\mathbf v\times\mathbf E/c^2)_\perp\).

Two combinations are the same for every observer, \(E^2-c^2B^2\) and \(\mathbf E\cdot\mathbf B\), so a pure magnetic field can be made partly electric but never purely electric. The same machinery gives the field of a moving charge: transform the Coulomb field of a charge at rest and it is squeezed into a pancake perpendicular to the motion, and if the charge accelerates the retarded Liénard–Wiechert fields carry energy away as radiation, beamed forward into a cone of half-angle about \(1/\gamma\).

The experiments watch a current-carrying wire acquire a charge when seen from a moving frame, flatten the field of a fast charge into its pancake, and follow an electron round a storage ring to see where synchrotron light comes from.""",r"""電場と磁場は二つのものではなく一つ、電磁場テンソル \(F^{\mu\nu}\) であり、それが \(\mathbf E\) と \(\mathbf B\) にどう分かれるかは、誰が見るかで変わります。マクスウェル方程式は相対論より前から相対論的でした。それが予言する速さ \(c=1/\sqrt{\mu_0\varepsilon_0}\) はどの慣性系でも同じです。アインシュタインの 1905 年の論文「運動物体の電気力学について」は、磁石とコイルの話から始まります。誘導電流は両者の相対運動だけで決まるのに、教科書の説明では一方の系では磁気力、他方の系では電気力と呼ばれる、という問題です。

4 元ベクトルの言葉ではポテンシャルは \(A^\mu=(\phi/c,\mathbf A)\) をなし、場は反対称テンソル \(F^{\mu\nu}=\partial^\mu A^\nu-\partial^\nu A^\mu\) で、時間の行に \(E_i/c\)、空間のブロックに \(B_k\) が入ります。マクスウェル方程式は \(\partial_\mu F^{\mu\nu}=\mu_0J^\nu\) と \(\partial_{[\lambda}F_{\mu\nu]}=0\) の 2 行になります。ブーストのもとで \(F\) はテンソルとして \(F'=\Lambda F\Lambda^{\mathsf T}\) と変換され、運動方向の成分は変わらず、横の成分は混ざります。\(\mathbf E'_\perp=\gamma(\mathbf E+\mathbf v\times\mathbf B)_\perp\)、\(\mathbf B'_\perp=\gamma(\mathbf B-\mathbf v\times\mathbf E/c^2)_\perp\) です。

\(E^2-c^2B^2\) と \(\mathbf E\cdot\mathbf B\) の二つの組み合わせはどの観測者にも同じなので、純粋な磁場の一部を電場にすることはできても、純粋な電場にすることはできません。同じしくみで運動する電荷の場も得られます。静止した電荷のクーロン場を変換すると、運動に垂直なパンケーキの形に押しつぶされます。電荷が加速すると、遅延したリエナール・ヴィーヘルトの場がエネルギーを放射として運び去り、それは半頂角およそ \(1/\gamma\) の円錐の中へ前向きに集められます。

ここでの実験では、電流の流れる導線が動く系から見ると電荷をもつようすを見て、速い電荷の場をパンケーキに押しつぶし、蓄積リングを回る電子を追ってシンクロトロン光がどこから来るのかを確かめます。""",'physics','Special relativity and Lorentz transformations; Maxwell\'s equations and the fields of charges and currents; tensors and index notation; radiation from accelerated charges','特殊相対論とローレンツ変換、マクスウェル方程式と電荷・電流の場、テンソルと添字記法、加速する電荷からの放射','D. Tong · Lectures on Electromagnetism, chapters 5 and 6 (University of Cambridge)','https://www.damtp.cam.ac.uk/user/tong/em.html',[
L('re-wire-boost','1. E and B mix under a boost: a wire seen from a moving charge','1. ブーストで E と B が混ざる：動く電荷から見た導線',
 r"""A long copper wire carries a steady current \(I\). In the frame of the wire it is neutral: the positive ions sit still and the conduction electrons drift past with exactly the same number per meter, so there is no electric field outside, only the magnetic field \(B=\mu_0I/2\pi r\) circling the wire. A positive test charge \(q\) moving at speed \(v\) parallel to the current feels the magnetic force \(qvB\), pulling it toward the wire.

Try: Switch frames, drag the gold charge toward or away from the wire, and drag the point on the graph to change \(v\).

Now sit on the test charge. It is at rest, so no magnetic force can act on it, yet it must still be pulled in, because whether it hits the wire cannot depend on the frame.

The resolution is length contraction. In the charge's frame the ion lattice moves at \(-v\) and is contracted, so the ion density rises by \(\gamma\); the electrons move faster than before, and their density rises by more, because their spacing is contracted from its own rest length by the larger factor \(\gamma_{u'}\). The two no longer cancel: the wire carries a net line charge \(\lambda'=-\gamma vI/c^2\), and its electric field \(E'=\gamma vB\) supplies the force \(\gamma qvB\).

The extra \(\gamma\) is right: a transverse force on a particle at rest in the moving frame is larger by \(\gamma\) than the same force seen in the lab. This is the field transformation \(\mathbf E'_\perp=\gamma(\mathbf E+\mathbf v\times\mathbf B)_\perp\) at work, and it holds for any drift speed: the drift of real electrons is under a millimeter per second, but \(\lambda'\) depends only on the current. The readout and the matrix quote \(F^{\mu\nu}\) in both frames.""",
 r"""長い銅線に一定の電流 \(I\) が流れています。導線の系では導線は中性です。正のイオンは静止し、伝導電子は 1 メートルあたりちょうど同じ数で流れていくので、外側に電場はなく、導線を取り巻く磁場 \(B=\mu_0I/2\pi r\) だけがあります。電流と平行に速さ \(v\) で動く正の試験電荷 \(q\) は磁気力 \(qvB\) を受け、導線へ引き寄せられます。

試す：系を切り替え、金色の電荷を導線に近づけたり遠ざけたりし、グラフの点をドラッグして \(v\) を変えてください。

今度は試験電荷に乗ってみます。電荷は静止しているので磁気力は働きません。それでも引き寄せられなければなりません。導線にぶつかるかどうかが系によって変わるはずはないからです。

答えはローレンツ収縮です。電荷の系ではイオンの格子は \(-v\) で動いて縮むので、イオンの密度は \(\gamma\) 倍になります。電子は前より速く動き、その密度はもっと増えます。電子の間隔は、それ自身の静止時の長さから、より大きな因子 \(\gamma_{u'}\) で縮むからです。二つはもはや打ち消し合わず、導線は正味の線電荷 \(\lambda'=-\gamma vI/c^2\) をもち、その電場 \(E'=\gamma vB\) が力 \(\gamma qvB\) を与えます。

余分な \(\gamma\) は正しいものです。動く系で静止している粒子に働く横向きの力は、実験室で見た同じ力より \(\gamma\) 倍大きいのです。これが場の変換 \(\mathbf E'_\perp=\gamma(\mathbf E+\mathbf v\times\mathbf B)_\perp\) の働きで、ドリフトの速さによらず成り立ちます。実際の電子のドリフトは毎秒 1 ミリメートルにも満たないのですが、\(\lambda'\) は電流だけで決まります。読み取り欄と行列は両方の系での \(F^{\mu\nu}\) を示します。""",
 [('Fields across the motion','運動に垂直な場',r"\begin{aligned}\mathbf E'_\perp&=\gamma(\mathbf E+\mathbf v\times\mathbf B)_\perp\\\mathbf B'_\perp&=\gamma\big(\mathbf B-\tfrac{\mathbf v\times\mathbf E}{c^2}\big)_\perp\end{aligned}"),
  ('Boost of the field tensor','場のテンソルのブースト',r"F'^{\mu\nu}=\Lambda^\mu{}_\alpha\Lambda^\nu{}_\beta F^{\alpha\beta}"),
  ('Charge on the wire','導線の線電荷',r"\lambda'=-\frac{\gamma vI}{c^2}")],
 r"With \(I=10\) A and \(r=1\) cm the wire's field is \(B=\mu_0I/2\pi r=2.0\times10^{-4}\) T. A charge moving at \(v=0.6c\), \(\gamma=1.25\), sees \(E'=\gamma vB=4.5\times10^{4}\) V/m and \(B'=\gamma B=2.5\times10^{-4}\) T. The invariant is unchanged: \(E^2-c^2B^2=-(6.0\times10^4)^2\) in the wire frame and \((4.5\times10^4)^2-(7.5\times10^4)^2=-(6.0\times10^4)^2\) V\(^2\)/m\(^2\) in the charge's frame.",
 r"\(I=10\) A、\(r=1\) cm では導線の磁場は \(B=\mu_0I/2\pi r=2.0\times10^{-4}\) T です。\(v=0.6c\)（\(\gamma=1.25\)）で動く電荷には \(E'=\gamma vB=4.5\times10^{4}\) V/m、\(B'=\gamma B=2.5\times10^{-4}\) T が見えます。不変量は変わりません。導線の系では \(E^2-c^2B^2=-(6.0\times10^4)^2\)、電荷の系では \((4.5\times10^4)^2-(7.5\times10^4)^2=-(6.0\times10^4)^2\) V\(^2\)/m\(^2\) です。",
 r"The ions and electrons are drawn far apart and the electron drift is exaggerated by a factor of about \(10^{11}\), so that the change in spacing can be seen; the wire is not to scale. The net charge in the moving frame is real but tiny, \(\lambda'\sim10^{-8}\) C/m here, against about \(10^{4}\) C/m of mobile charge, which is why the magnetic force between currents is so much weaker than the electric force between their unbalanced charges would be.",
 r"イオンと電子は間隔を大きく描き、電子のドリフトは約 \(10^{11}\) 倍に誇張して、間隔の変化が見えるようにしています。導線の縮尺は正確ではありません。動く系での正味の電荷は実在しますがごく小さく、ここでは \(\lambda'\sim10^{-8}\) C/m で、動ける電荷は約 \(10^{4}\) C/m あります。電流どうしの磁気力が、打ち消されていない電荷どうしの電気力よりはるかに弱いのはそのためです。",
 'Can a boost turn the magnetic field of the wire into a purely electric field?','ブーストで導線の磁場を純粋な電場に変えることはできますか？',
 r"No. \(E^2-c^2B^2\) is invariant and equals \(-c^2B^2<0\) in the wire frame, so every observer sees \(cB'>E'\). A purely electric field would need \(E^2-c^2B^2>0\).",
 r"できません。\(E^2-c^2B^2\) は不変で、導線の系では \(-c^2B^2<0\) なので、どの観測者にも \(cB'>E'\) です。純粋な電場には \(E^2-c^2B^2>0\) が必要です。",
 [p('beta',r'Speed of the charge \(\beta=v/c\)',r'電荷の速さ \(\beta=v/c\)',0,0.95,0.01,0.6),p('r',r'Distance from the wire \(r\) (cm)',r'導線からの距離 \(r\)（cm）',0.5,5,0.1,1),p('u',r'Electron drift shown \(u/c\) (exaggerated)',r'表示する電子のドリフト \(u/c\)（誇張）',0.1,0.9,0.05,0.5),c('view','Frame','見る系',0,1,1,0,[['Wire frame','導線の系'],["Charge's frame",'電荷の静止系']])]),
L('re-moving-charge','2. The field of a fast charge: the pancake','2. 速い電荷の場：パンケーキ',
 r"""A charge moving at constant velocity has the Coulomb field of its rest frame, transformed. Boost the field \(q\hat{\mathbf r}/4\pi\varepsilon_0r^2\) and express it at one instant in the lab: it still points radially away from the charge's present position, not from where it was, but its strength depends on the angle \(\theta\) from the direction of motion, \(E=\dfrac{q}{4\pi\varepsilon_0R^2}\dfrac{1-\beta^2}{(1-\beta^2\sin^2\theta)^{3/2}}\).

Try: Drag the tip of the velocity arrow to set \(\beta\); Play sends the observer past.

Along the line of motion the field is weaker by \(1/\gamma^2\); across it, stronger by \(\gamma\). A surface of constant \(|E|\) is a sphere for a charge at rest and becomes a pancake, flattened by \(1/\gamma\) along the motion and widened by \(\sqrt\gamma\) across it, and the field lines, evenly spread in the rest frame, crowd toward the transverse plane: a line leaving at angle \(\theta_0\) in the rest frame runs at \(\tan\theta=\gamma\tan\theta_0\).

Gauss's law still holds, because the total flux through any sphere is \(q/\varepsilon_0\) whatever the speed. The motion also makes a magnetic field, \(\mathbf B=\mathbf v\times\mathbf E/c^2\), circling the line of flight.

An observer at distance \(b\) from the track sees the field as a pulse. Its transverse part rises to \(\gamma q/4\pi\varepsilon_0b^2\) and lasts a time of order \(b/\gamma v\), while the longitudinal part is an odd blip whose peak does not grow with \(\gamma\) at all. The impulse delivered to a charge at rest is \(\int qE_\perp\,dt=q^2/2\pi\varepsilon_0bv\), the same as without relativity, which is why fast particles lose energy in matter by brief, intense kicks. To a relativistic observer the pulse looks like a flash of light, the idea behind the Weizsäcker–Williams treatment of a fast charge as a cloud of virtual photons.""",
 r"""一定の速度で動く電荷の場は、静止系のクーロン場を変換したものです。場 \(q\hat{\mathbf r}/4\pi\varepsilon_0r^2\) をブーストし、実験室の一つの時刻で表すと、場はそれでも電荷の過去の位置ではなく現在の位置から放射状に外を向いていますが、その強さは運動方向からの角 \(\theta\) によって \(E=\dfrac{q}{4\pi\varepsilon_0R^2}\dfrac{1-\beta^2}{(1-\beta^2\sin^2\theta)^{3/2}}\) と変わります。

試す：速度の矢印の先端をドラッグして \(\beta\) を決め、再生すると観測者が通り過ぎます。

運動の方向では場は \(1/\gamma^2\) 倍に弱く、それに垂直な方向では \(\gamma\) 倍に強くなります。\(|E|\) が一定の面は、静止した電荷では球面ですが、運動方向に \(1/\gamma\) 倍につぶれ、横に \(\sqrt\gamma\) 倍に広がったパンケーキになります。静止系で一様に広がっていた力線は横の面へ寄り集まり、静止系で角 \(\theta_0\) で出る力線は \(\tan\theta=\gamma\tan\theta_0\) の向きに走ります。

ガウスの法則はそのまま成り立ち、どの球面を通る全流束も速さによらず \(q/\varepsilon_0\) です。運動は磁場 \(\mathbf B=\mathbf v\times\mathbf E/c^2\) も作り、飛ぶ線のまわりを回ります。

軌道から距離 \(b\) の観測者には、場はパルスとして見えます。横の成分は \(\gamma q/4\pi\varepsilon_0b^2\) まで上がり、\(b/\gamma v\) 程度の時間だけ続きます。縦の成分は奇関数の小さな振れで、そのピークは \(\gamma\) とともにまったく大きくなりません。静止した電荷に与えられる力積は \(\int qE_\perp\,dt=q^2/2\pi\varepsilon_0bv\) で、相対論がない場合と同じです。速い粒子が物質中で短く強い一撃によってエネルギーを失うのはこのためです。相対論的な観測者にはこのパルスは光の閃きのように見え、速い電荷を仮想光子の雲として扱うヴァイツゼッカー・ウィリアムズの方法の考え方になっています。""",
 [('Field of the charge','電荷の場',r"E(R,\theta)=\frac{q}{4\pi\varepsilon_0R^2}\,\frac{1-\beta^2}{(1-\beta^2\sin^2\theta)^{3/2}}"),
  ('Tilt of the field lines','力線の傾き',r"\tan\theta=\gamma\tan\theta_0"),
  ('Magnetic field','磁場',r"\mathbf B=\frac{\mathbf v\times\mathbf E}{c^2}"),
  ('Pulse at distance b','距離 b でのパルス',r"E_\perp(t)=\frac{q}{4\pi\varepsilon_0}\frac{\gamma b}{(b^2+\gamma^2v^2t^2)^{3/2}}")],
 r"At \(\beta=0.8\), \(\gamma=5/3\): the field across the motion is \(\gamma=1.67\) times the Coulomb value and along it \(1/\gamma^2=0.36\) times. A muon of the cosmic rays at \(\gamma=20\) passing an electron at \(b=1\) nm gives a transverse pulse of peak \(\gamma e/4\pi\varepsilon_0b^2=20\times1.44\times10^{9}\ \text{V/m}=2.9\times10^{10}\) V/m lasting about \(b/\gamma c\approx1.7\times10^{-19}\) s.",
 r"\(\beta=0.8\)（\(\gamma=5/3\)）では、運動に垂直な方向の場はクーロン場の \(\gamma=1.67\) 倍、運動の方向では \(1/\gamma^2=0.36\) 倍です。\(\gamma=20\) の宇宙線のミューオンが \(b=1\) nm のところの電子を通り過ぎると、ピークが \(\gamma e/4\pi\varepsilon_0b^2=20\times1.44\times10^{9}\ \text{V/m}=2.9\times10^{10}\) V/m で、約 \(b/\gamma c\approx1.7\times10^{-19}\) s 続く横向きのパルスになります。",
 r"These are the fields of a charge that has always moved uniformly. A charge that started or stopped carries the news at \(c\), and outside that sphere the field still belongs to the old motion (the radiation-and-antennas topic follows that kink). The pancake surface is drawn at one field level; its outline, not the brightness of the lines, is the quantitative picture. The field lines start at the present position of the charge, which is special to uniform motion.",
 r"これは、いつも一様に動いてきた電荷の場です。動き始めたり止まったりした電荷は、その知らせを速さ \(c\) で運び、その球の外では場は以前の運動のものです（放射とアンテナの項目がその折れ目を追っています）。パンケーキの面は一つの場の強さで描いています。定量的なのは線の明るさではなく面の輪郭です。力線が電荷の現在の位置から出ていることは、一様な運動に特有のことです。",
 'Why does the impulse a fast charge gives a nearby electron stop growing with the Lorentz factor, although the peak field keeps growing?','速い電荷が近くの電子に与える力積は、ピークの場が大きくなり続けるのに、なぜローレンツ因子とともに大きくならなくなるのですか？',
 r"The peak \(E_\perp\) grows as \(\gamma\) but the pulse lasts only about \(b/\gamma v\), so the area under it, \(\int E_\perp\,dt=q/2\pi\varepsilon_0bv\), depends on \(v\) alone. At high speed \(v\to c\) and the impulse saturates.",
 r"ピークの \(E_\perp\) は \(\gamma\) に比例して大きくなりますが、パルスは約 \(b/\gamma v\) しか続かないので、その下の面積 \(\int E_\perp\,dt=q/2\pi\varepsilon_0bv\) は \(v\) だけで決まります。速さが大きいと \(v\to c\) で、力積は飽和します。",
 [p('beta',r'Speed \(\beta=v/c\)',r'速さ \(\beta=v/c\)',0,0.99,0.01,0.8)]),
L('re-synchrotron','3. Liénard–Wiechert fields and synchrotron light','3. リエナール・ヴィーヘルトの場とシンクロトロン光',
 r"""An accelerated charge radiates. Its field at a point is fixed by where it was at the retarded time \(t_r\), when the signal left, \(t-t_r=|\mathbf r-\mathbf r_q(t_r)|/c\), and far away it is dominated by the acceleration term of the Liénard–Wiechert field, \(\mathbf E=\dfrac{q}{4\pi\varepsilon_0c}\dfrac{\hat{\mathbf n}\times\big[(\hat{\mathbf n}-\boldsymbol\beta)\times\dot{\boldsymbol\beta}\big]}{\kappa^3R}\) with \(\kappa=1-\hat{\mathbf n}\cdot\boldsymbol\beta\).

Try: Play runs the electron round the ring; the trace on the right is the field a distant observer receives.

The factor \(\kappa^{-3}\) is the whole story of synchrotron light. For an electron going round a circle with speed \(\beta c\) the acceleration is perpendicular to the velocity and the power per solid angle is \(\dfrac{dP}{d\Omega}\propto\dfrac{1}{(1-\beta\cos\theta)^3}\Big[1-\dfrac{\sin^2\theta\cos^2\phi}{\gamma^2(1-\beta\cos\theta)^2}\Big]\), with \(\theta\) measured from the velocity. At low speed this is the doughnut of a dipole; as \(\gamma\) grows it folds forward into a narrow searchlight of half-angle about \(1/\gamma\), tangent to the orbit and sweeping round with the electron.

A distant observer in the plane of the ring is lit only while the searchlight passes, for an emission time of about \(R/\gamma c\), and the signal is compressed further because the electron chases its own light: the received pulse lasts about \(R/\gamma^3c\). A pulse that short has a spectrum reaching up to the critical frequency \(\omega_c=\tfrac32\gamma^3c/R\).

The total power, \(P=\dfrac{q^2c\,\beta^4\gamma^4}{6\pi\varepsilon_0R^2}\), grows as \(\gamma^4\), so an electron in a 3 GeV ring loses about a megaelectronvolt every turn and the radio-frequency cavities must put it back. What was a nuisance for particle physicists is now the brightest X-ray source on Earth.""",
 r"""加速する電荷は放射します。ある点での場は、信号が出た遅延時刻 \(t_r\)、つまり \(t-t_r=|\mathbf r-\mathbf r_q(t_r)|/c\) のときに電荷がどこにいたかで決まり、遠方ではリエナール・ヴィーヘルトの場の加速度の項 \(\mathbf E=\dfrac{q}{4\pi\varepsilon_0c}\dfrac{\hat{\mathbf n}\times\big[(\hat{\mathbf n}-\boldsymbol\beta)\times\dot{\boldsymbol\beta}\big]}{\kappa^3R}\)（\(\kappa=1-\hat{\mathbf n}\cdot\boldsymbol\beta\)）が支配します。

試す：再生すると電子がリングを回ります。右の波形は遠方の観測者が受け取る場です。

因子 \(\kappa^{-3}\) がシンクロトロン光のすべてです。速さ \(\beta c\) で円を回る電子では加速度は速度に垂直で、単位立体角あたりのパワーは \(\dfrac{dP}{d\Omega}\propto\dfrac{1}{(1-\beta\cos\theta)^3}\Big[1-\dfrac{\sin^2\theta\cos^2\phi}{\gamma^2(1-\beta\cos\theta)^2}\Big]\) です。\(\theta\) は速度から測ります。速さが小さいとこれは双極子のドーナツ形ですが、\(\gamma\) が大きくなると前方へ折れ曲がり、半頂角およそ \(1/\gamma\) の細いサーチライトになります。それは軌道に接し、電子とともに回ります。

リングの面内にいる遠方の観測者が照らされるのはサーチライトが通り過ぎる間だけで、放出の時間は約 \(R/\gamma c\) です。電子が自分の光を追いかけるので信号はさらに圧縮され、受け取るパルスは約 \(R/\gamma^3c\) しか続きません。これほど短いパルスのスペクトルは、臨界周波数 \(\omega_c=\tfrac32\gamma^3c/R\) まで届きます。

全パワー \(P=\dfrac{q^2c\,\beta^4\gamma^4}{6\pi\varepsilon_0R^2}\) は \(\gamma^4\) に比例して大きくなるので、3 GeV のリングの電子は 1 周ごとに約 1 メガ電子ボルトを失い、高周波空洞がそれを補わなければなりません。素粒子物理学者にとって厄介ものだったものが、今では地上で最も明るい X 線源です。""",
 [('Radiation field','放射の場',r"\mathbf E_{\rm rad}=\frac{q}{4\pi\varepsilon_0c}\,\frac{\hat{\mathbf n}\times[(\hat{\mathbf n}-\boldsymbol\beta)\times\dot{\boldsymbol\beta}]}{\kappa^3R}\bigg|_{t_r}"),
  ('Power per solid angle','立体角あたりのパワー',r"\frac{dP}{d\Omega}\propto\frac{1}{\kappa^3}\Big[1-\frac{\sin^2\theta\cos^2\phi}{\gamma^2\kappa^2}\Big]"),
  ('Total power','全パワー',r"P=\frac{q^2c\,\beta^4\gamma^4}{6\pi\varepsilon_0R^2}"),
  ('Critical frequency','臨界周波数',r"\omega_c=\frac{3\gamma^3c}{2R}")],
 r"A 3 GeV electron ring with 1.3 T bending magnets, the scale of the Australian Synchrotron in Melbourne, has \(\gamma=3000/0.511=5871\) and bending radius \(R=p/eB=7.70\) m. The light cone is \(1/\gamma=0.17\) mrad wide, the critical photon energy is \(\hbar\omega_c=\tfrac32\hbar c\gamma^3/R=7.8\) keV, hard X-rays, and the energy lost per turn is \(U_0=e^2\gamma^4/3\varepsilon_0R=0.93\) MeV.",
 r"曲げ磁石が 1.3 T の 3 GeV の電子リング（メルボルンのオーストラリアン・シンクロトロンの規模）では \(\gamma=3000/0.511=5871\)、曲率半径は \(R=p/eB=7.70\) m です。光の円錐の幅は \(1/\gamma=0.17\) mrad、臨界光子エネルギーは \(\hbar\omega_c=\tfrac32\hbar c\gamma^3/R=7.8\) keV の硬 X 線で、1 周あたりに失うエネルギーは \(U_0=e^2\gamma^4/3\varepsilon_0R=0.93\) MeV です。",
 r"The picture uses a small Lorentz factor so that the cone can be seen; real rings have \(\gamma\) in the thousands, and the readouts for a real ring use the energy and field sliders. The orbit is drawn as one continuous circle through the magnets; real rings bend only inside the dipoles and run straight between them. The received trace is the far-field acceleration term in the plane of the orbit, normalized to its peak.",
 r"円錐が見えるように、図では小さなローレンツ因子を使っています。実際のリングの \(\gamma\) は数千で、実際のリングについての読み取りはエネルギーと磁場のスライダーを使います。軌道は磁石を通る一つの連続した円として描いています。実際のリングは双極磁石の中でだけ曲がり、その間はまっすぐ進みます。受け取る波形は軌道面内での遠方の加速度の項で、ピークで規格化しています。",
 'Why is the received pulse so much shorter than the time the searchlight takes to sweep past the observer?','受け取るパルスが、サーチライトが観測者を通り過ぎる時間よりはるかに短いのはなぜですか？',
 r"While it is lit, the electron moves almost straight at the observer at nearly \(c\), so light emitted at the end of the sweep has a shorter distance to travel: arrival times are compressed by \(\kappa=1-\beta\cos\theta\approx1/2\gamma^2\). An emission time of order \(R/\gamma c\) arrives in about \(R/\gamma^3c\).",
 r"照らしている間、電子はほぼ \(c\) でほとんどまっすぐ観測者へ向かって動くので、掃引の終わりに出た光は進む距離が短くなります。到着時刻は \(\kappa=1-\beta\cos\theta\approx1/2\gamma^2\) 倍に圧縮され、\(R/\gamma c\) 程度の放出時間が約 \(R/\gamma^3c\) で届きます。",
 [p('g',r'Lorentz factor shown \(\gamma\)',r'表示するローレンツ因子 \(\gamma\)',1.05,12,0.05,4),p('E',r'Real ring: electron energy \(E\) (GeV)',r'実際のリング：電子のエネルギー \(E\)（GeV）',0.5,8,0.1,3),p('B',r'Real ring: dipole field \(B\) (T)',r'実際のリング：双極磁場 \(B\)（T）',0.3,2,0.05,1.3)])])
