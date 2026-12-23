# Addition by hand: superconductivity (exec'd by build.py). The first two labs are 3D.
add_expansion('superconductivity','Superconductivity: zero resistance and flux expulsion','超伝導：ゼロ抵抗と磁束の排除',r"""Cool lead, niobium or certain ceramics below a critical temperature and two things happen at once: electrical resistance vanishes, and a magnetic field is pushed out of the bulk. The second is the deeper of the two. A perfect conductor would merely trap whatever field it held; a superconductor expels it, so the superconducting state is a phase of matter with its own free energy, not just a very good metal.

London explained the expulsion with one equation that ties the supercurrent to the vector potential, and found that a field dies away within a penetration depth of the surface.

Ginzburg and Landau described the transition with a complex order parameter whose phase the material must choose, and Abrikosov showed that in many materials the field enters as a lattice of vortices, each carrying exactly one flux quantum h/2e.""",r"""鉛、ニオブ、ある種のセラミックスを臨界温度より下に冷やすと、二つのことが同時に起こります。電気抵抗が消え、磁場が内部から押し出されます。より深いのは後者です。完全導体なら、もっていた磁場を閉じ込めるだけですが、超伝導体は磁場を追い出します。したがって超伝導状態は、非常によい金属というだけではなく、それ自身の自由エネルギーをもつ物質の相です。

ロンドンは、超伝導電流をベクトルポテンシャルに結びつける一つの方程式でこの排除を説明し、磁場が表面から侵入長の範囲で消えることを見出しました。

ギンツブルグとランダウは、物質がその位相を選ばなければならない複素数の秩序パラメータで転移を記述し、アブリコソフは、多くの物質で磁場が渦糸の格子として入り、それぞれがちょうど一つの磁束量子 h/2e を運ぶことを示しました。""",'physics','Electromagnetism (Maxwell equations, vector potential), thermodynamics, complex numbers','電磁気学（マクスウェル方程式、ベクトルポテンシャル）、熱力学、複素数','MIT OpenCourseWare · 6.763 Applied Superconductivity (Fall 2005)','https://ocw.mit.edu/courses/6-763-applied-superconductivity-fall-2005/',[
L('meissner-sphere','1. The Meissner effect on a sphere','1. 球のマイスナー効果',
 r"""London proposed that the supercurrent is proportional to the vector potential, \(\mu_0\lambda^2\mathbf J=-\mathbf A\). Combined with Ampère’s law this gives \(\nabla^2\mathbf B=\mathbf B/\lambda^2\): inside the metal the field decays over the penetration depth \(\lambda\), typically 50 to 500 nm.

Try: Warm the sphere toward Tc and watch λ grow until the expulsion fails.

For a sphere in a uniform field the equation can be solved exactly. Outside, the field is the applied one plus that of a magnetic dipole pointing against it; inside, it is a modified spherical Bessel function that is largest at the surface. The two join smoothly at the surface. Here the sphere’s size is fixed in units of \(\lambda_0\), the depth at zero temperature, and warming it toward Tc makes \(\lambda\) grow until the expulsion fails.""",
 r"""ロンドンは、超伝導電流がベクトルポテンシャルに比例する \(\mu_0\lambda^2\mathbf J=-\mathbf A\) と提案しました。これをアンペールの法則と組み合わせると \(\nabla^2\mathbf B=\mathbf B/\lambda^2\) となり、金属の内部で磁場は侵入長 \(\lambda\)、ふつう 50 から 500 nm の範囲で減衰します。

試す：球を Tc に向けて温め、λ が大きくなって排除が効かなくなる様子を見てください。

一様な磁場の中の球では、この方程式を厳密に解けます。外側の磁場は、加えた磁場と、それと逆向きの磁気双極子の磁場の和です。内側は表面で最大になる変形球ベッセル関数で、二つは表面でなめらかにつながります。ここでは球の大きさを、絶対零度での侵入長 \(\lambda_0\) を単位に固定しています。Tc に向けて温めると \(\lambda\) が大きくなり、やがて排除が効かなくなります。""",
 [('London equation','ロンドン方程式',r"\nabla^2\mathbf B=\frac{\mathbf B}{\lambda^2}"),
  ('Penetration depth','侵入長',r"\lambda(T)=\frac{\lambda_0}{\sqrt{1-(T/T_c)^4}}"),
  ('Dipole moment','双極子モーメント',r"\frac{m}{m_{\rm perfect}}=1-\frac{3\lambda}{R}\coth\frac{R}{\lambda}+\frac{3\lambda^2}{R^2}"),
  ('Field at the equator','赤道での磁場',r"B_{\rm equator}=B_0\Bigl(1+\frac{m}{2\,m_{\rm perfect}}\Bigr)")],
 r'Take a sphere twelve penetration depths across in radius, \(R=12\lambda_0\), at half the critical temperature. Then \(\lambda=\lambda_0/\sqrt{1-0.5^4}=1.033\lambda_0\) and \(R/\lambda=11.62\). The induced moment is \(1-3/11.62\times\coth11.62+3/11.62^2=0.764\) of a perfect diamagnet’s, because the outer shell, about one \(\lambda\) thick, is partly penetrated. The field just outside the equator is \(1.382B_0\), short of the ideal 1.5, and at the center it is \(2\times10^{-4}B_0\). Warm to \(t=0.9\) and \(\lambda\) grows to \(1.71\lambda_0\): the moment falls to 0.634 and the center field rises to \(0.012B_0\). A sphere forty depths in radius keeps 0.927 at \(t=0\).',
 r'半径が侵入長の 12 倍、\(R=12\lambda_0\) の球を、臨界温度の半分の温度で考えます。\(\lambda=\lambda_0/\sqrt{1-0.5^4}=1.033\lambda_0\) で、\(R/\lambda=11.62\) です。誘導モーメントは完全反磁性体の \(1-3/11.62\times\coth11.62+3/11.62^2=0.764\) 倍です。厚さおよそ \(\lambda\) 一つ分の外殻に、磁場が一部侵入するからです。赤道のすぐ外の磁場は \(1.382B_0\) で、理想の 1.5 には届かず、中心では \(2\times10^{-4}B_0\) です。\(t=0.9\) まで温めると \(\lambda\) は \(1.71\lambda_0\) に伸び、モーメントは 0.634 に下がり、中心の磁場は \(0.012B_0\) に上がります。半径が侵入長の 40 倍の球は、\(t=0\) で 0.927 を保ちます。',
 r'This is the London model with the two-fluid law for \(\lambda(T)\); it treats the superconductor as a local, linear medium and is accurate when \(\lambda\) is much larger than the coherence length (type II, London limit). The applied field is assumed far below the critical field, so the sphere stays wholly superconducting; a real sphere enters an intermediate state when its equator reaches the critical field. Above Tc the normal metal is drawn as nonmagnetic. The screening ring marks the direction of the current, which actually spreads through the outer shell as \(\sin\theta\).',
 r'これは \(\lambda(T)\) に二流体の法則を使ったロンドンのモデルです。超伝導体を局所的で線形な媒質として扱い、\(\lambda\) がコヒーレンス長よりずっと大きいとき（第二種、ロンドン極限）に正確です。加える磁場は臨界磁場よりずっと小さいと仮定しているので、球は全体が超伝導のままです。実際の球は、赤道の磁場が臨界磁場に達すると中間状態に入ります。Tc より上の常伝導金属は非磁性として描いています。遮蔽電流の輪は電流の向きを表しており、実際の電流は外殻全体に \(\sin\theta\) に比例して広がっています。',
 'Why is the field strongest at the equator?','なぜ赤道で磁場が最も強いのですか？',
 r'The flux that would have passed through the sphere has to go around it, and it is squeezed into the gap beside the equator. For a perfect diamagnet the normal component of B vanishes on the surface and the tangential component is \(\tfrac32B_0\sin\theta\), largest at \(\theta=90^\circ\). This is why a type I sphere first lets field in at its equator, at two thirds of the critical field.',
 r'球を通り抜けるはずだった磁束は球を回り込まなければならず、赤道の横のすき間に押し込められます。完全反磁性体では表面で B の法線成分がゼロになり、接線成分は \(\tfrac32B_0\sin\theta\) で、\(\theta=90^\circ\) で最大です。第一種の球が、臨界磁場の三分の二でまず赤道から磁場を入れはじめるのはこのためです。',
 [p('t','Temperature t = T / Tc','温度 t = T / Tc',0,1.2,0.01,0.5),p('a0','Radius R / λ₀','半径 R / λ₀',2,60,0.5,12)]),
L('gl-transition','2. Ginzburg–Landau: a ring of minima','2. ギンツブルグ・ランダウ：最小の輪',
 r"""Ginzburg and Landau described the superconducting state by a complex order parameter \(\psi\), with \(|\psi|^2\) the density of superconducting electrons and its phase the thing that makes currents flow. Near Tc the free energy can be expanded in powers of \(|\psi|^2\): \(a|\psi|^2+\tfrac b2|\psi|^4\), with \(a\) changing sign at Tc.

Try: Compare the free energy above and below Tc, and watch the single minimum become a circle.

Above Tc the minimum is at \(\psi=0\). Below Tc the minimum is a circle, \(|\psi|^2=-a/b\), and the material has to settle at one point of it: the phase symmetry is broken. The energy gained falls as \((T_c-T)^2\), so its second derivative, the specific heat, jumps at Tc without any latent heat: a second-order transition.""",
 r"""ギンツブルグとランダウは、超伝導状態を複素数の秩序パラメータ \(\psi\) で記述しました。\(|\psi|^2\) は超伝導電子の密度で、その位相が電流を流すものです。Tc の近くでは自由エネルギーを \(|\psi|^2\) のべきで展開でき、\(a|\psi|^2+\tfrac b2|\psi|^4\) となります。\(a\) は Tc で符号を変えます。

試す：Tc より上と下の自由エネルギーを比べ、一つの最小が円に変わる様子を見てください。

Tc より上では最小は \(\psi=0\) にあります。Tc より下では最小は円 \(|\psi|^2=-a/b\) になり、物質はその上の一点に落ち着かなければなりません。位相の対称性が破れるのです。得られるエネルギーは \((T_c-T)^2\) で下がるので、その二階微分である比熱は、潜熱なしに Tc で跳びます。これが二次転移です。""",
 [('Free energy','自由エネルギー',r"\begin{aligned}f_s-f_n&=a|\psi|^2+\frac b2|\psi|^4\\a&=a_0(T-T_c)\end{aligned}"),
  ('Order parameter below Tc','Tc より下の秩序パラメータ',r"|\psi|^2=\frac{a_0(T_c-T)}{b}"),
  ('Energy gained','得られるエネルギー',r"f_s-f_n=-\frac{a_0^2(T_c-T)^2}{2b}=-\frac{B_c^2}{2\mu_0}"),
  ('Jump in specific heat','比熱の跳び',r"\Delta C=\frac{a_0^2T_c}{b}")],
 r'In units with \(a_0T_c=b=1\), at \(t=T/T_c=0.6\) the coefficient is \(a=-0.4\), so the minimum sits at \(|\psi|^2=0.4\), \(|\psi|=0.632\), with \(f_s-f_n=-0.4^2/2=-0.08\). Halving the distance to Tc, \(t=0.8\), halves \(|\psi|^2\) to 0.2 and quarters the condensation energy to \(-0.02\). Differentiating \(-a_0^2(T_c-T)^2/(2b)\) twice and multiplying by \(-T\) gives a heat capacity jump of \(a_0^2T_c/b\) at Tc; in aluminum it is about 1.4 times the normal-state \(\gamma T_c\), close to the value 1.43 that the BCS theory predicts. The coherence length grows as \(\xi_0/\sqrt{1-t}\): 1.58\(\xi_0\) at \(t=0.6\).',
 r'\(a_0T_c=b=1\) の単位で、\(t=T/T_c=0.6\) では係数は \(a=-0.4\) なので、最小は \(|\psi|^2=0.4\)、\(|\psi|=0.632\) にあり、\(f_s-f_n=-0.4^2/2=-0.08\) です。Tc までの距離を半分の \(t=0.8\) にすると、\(|\psi|^2\) は半分の 0.2 になり、凝縮エネルギーは四分の一の \(-0.02\) になります。\(-a_0^2(T_c-T)^2/(2b)\) を二回微分して \(-T\) をかけると、Tc での熱容量の跳びは \(a_0^2T_c/b\) です。アルミニウムでは常伝導の \(\gamma T_c\) のおよそ 1.4 倍で、BCS 理論が予言する 1.43 に近い値です。コヒーレンス長は \(\xi_0/\sqrt{1-t}\) で伸び、\(t=0.6\) では 1.58\(\xi_0\) です。',
 r'The expansion is valid only near Tc, where \(|\psi|\) is small; the curves are drawn down to \(t=0\) to show their shape, but the true order parameter saturates and the specific heat falls exponentially at low temperature. The spatial gradient term and the magnetic field, which give the coherence length and the penetration depth, are left out of the surface; only uniform states are shown. The heat capacity is scaled to the weak-coupling BCS jump.',
 r'この展開は、\(|\psi|\) が小さい Tc の近くでだけ成り立ちます。曲線は形を見せるために \(t=0\) まで描いていますが、本当の秩序パラメータは飽和し、低温では比熱が指数関数的に下がります。コヒーレンス長と侵入長を与える空間勾配の項と磁場は、曲面には入れていません。示しているのは一様な状態だけです。熱容量は弱結合 BCS の跳びに合わせた尺度です。',
 'If every phase has the same energy, why does the phase matter?','どの位相もエネルギーが同じなら、なぜ位相が問題になるのですか？',
 r'A uniform phase costs nothing, but a phase that varies in space does: the gradient term \(\frac{\hbar^2}{2m^*}|(\nabla-\tfrac{2ie}{\hbar}\mathbf A)\psi|^2\) charges for every twist. A supercurrent is exactly a phase gradient, \(\mathbf J\propto|\psi|^2(\hbar\nabla\theta-2e\mathbf A)\), and because the phase must return to itself around any loop, the flux through a ring of superconductor is quantized in units of \(h/2e\).',
 r'一様な位相にはエネルギーがかかりませんが、空間的に変わる位相にはかかります。勾配の項 \(\frac{\hbar^2}{2m^*}|(\nabla-\tfrac{2ie}{\hbar}\mathbf A)\psi|^2\) が、ねじれごとに代価を課します。超伝導電流はまさに位相の勾配で \(\mathbf J\propto|\psi|^2(\hbar\nabla\theta-2e\mathbf A)\) となり、位相はどの輪を一周しても元に戻らなければならないので、超伝導体の輪を通る磁束は \(h/2e\) を単位に量子化されます。',
 [p('t','Temperature t = T / Tc','温度 t = T / Tc',0,1.4,0.01,0.6),p('phi','Phase of ψ (degrees)','ψ の位相（度）',0,359,1,30)]),
L('vortex-lattice','3. Vortices and the flux quantum','3. 渦糸と磁束量子',
 r"""In a type II superconductor, where the ratio \(\kappa=\lambda/\xi\) of the penetration depth to the coherence length exceeds \(1/\sqrt2\), it pays for the field to enter above a lower critical field Hc1 in thin tubes. Each vortex has a normal core of radius \(\xi\), and around it a supercurrent that confines exactly one flux quantum \(\Phi_0=h/2e\) within a few \(\lambda\).

Try: Raise the field toward Hc2 and watch the vortex cores crowd together.

In London theory the field of one vortex is \(\Phi_0K_0(r/\lambda)/(2\pi\lambda^2)\). Vortices repel, and Abrikosov showed they form a lattice; the triangular one has the lowest energy. The mean field is one flux quantum per unit cell, so the spacing follows from the field alone. As the field rises toward Hc2 the cores crowd together until superconductivity is lost.""",
 r"""侵入長とコヒーレンス長の比 \(\kappa=\lambda/\xi\) が \(1/\sqrt2\) より大きい第二種超伝導体では、下部臨界磁場 Hc1 より上で、磁場が細い管として入る方が得になります。各渦糸は半径 \(\xi\) の常伝導の芯をもち、そのまわりの超伝導電流が、ちょうど一つの磁束量子 \(\Phi_0=h/2e\) を \(\lambda\) の数倍の範囲に閉じ込めます。

試す：磁場を Hc2 に近づけて、渦糸の芯が密集していく様子を見てください。

ロンドン理論では一つの渦糸の磁場は \(\Phi_0K_0(r/\lambda)/(2\pi\lambda^2)\) です。渦糸は互いに反発し、アブリコソフはそれが格子をなすことを示しました。エネルギーが最も低いのは三角格子です。平均磁場は単位胞あたり一つの磁束量子なので、間隔は磁場だけで決まります。磁場が Hc2 に近づくと芯が密集し、やがて超伝導は失われます。""",
 [('Flux quantum','磁束量子',r"\Phi_0=\frac{h}{2e}=2.068\times10^{-15}\ \text{Wb}"),
  ('Field of one vortex','一つの渦糸の磁場',r"B(r)=\frac{\Phi_0}{2\pi\lambda^2}K_0\!\left(\frac r\lambda\right)"),
  ('Mean field','平均磁場',r"\bar B=\frac{\Phi_0}{\tfrac{\sqrt3}{2}a^2}"),
  ('Upper critical field','上部臨界磁場',r"H_{c2}=\frac{\Phi_0}{2\pi\xi^2}"),
  ('Lower critical field','下部臨界磁場',r"H_{c1}\approx\frac{\Phi_0\ln\kappa}{4\pi\lambda^2}")],
 r'Niobium–titanium, the wire of MRI magnets, has \(\lambda\approx300\) nm and \(\kappa=\lambda/\xi\approx60\), so \(\xi=5\) nm. Its upper critical field is \(\Phi_0/(2\pi\xi^2)=2.068\times10^{-15}/(2\pi\times25\times10^{-18})=13.2\) T, and its lower one about \(\Phi_0\ln60/(4\pi\lambda^2)=7.5\) mT. At a mean field of 0.0395 T the vortex spacing is \(a=\sqrt{2\Phi_0/(\sqrt3\bar B)}=246\) nm, 0.82\(\lambda\). Because the fields of neighboring vortices overlap, the field between them only dips to 97% of the mean.',
 r'MRI の磁石の線材であるニオブ・チタンは、\(\lambda\approx300\) nm、\(\kappa=\lambda/\xi\approx60\) なので \(\xi=5\) nm です。上部臨界磁場は \(\Phi_0/(2\pi\xi^2)=2.068\times10^{-15}/(2\pi\times25\times10^{-18})=13.2\) T、下部臨界磁場はおよそ \(\Phi_0\ln60/(4\pi\lambda^2)=7.5\) mT です。平均磁場 0.0395 T では渦糸の間隔は \(a=\sqrt{2\Phi_0/(\sqrt3\bar B)}=246\) nm、つまり 0.82\(\lambda\) です。隣りあう渦糸の磁場が重なるので、間の磁場は平均の 97% までしか下がりません。',
 r'The London vortex field diverges logarithmically at the center; the picture cuts it off at the core radius \(\xi\), and the London model is good only while the cores are far apart (\(\bar B\ll H_{c2}\)). The Hc1 formula is the leading term for large \(\kappa\). Real lattices are pinned and distorted by defects, which is what lets a superconducting wire carry current without the vortices drifting and dissipating energy.',
 r'ロンドンの渦糸の磁場は中心で対数的に発散します。図では芯の半径 \(\xi\) で打ち切っており、ロンドンのモデルが正しいのは芯どうしが十分に離れている間（\(\bar B\ll H_{c2}\)）だけです。Hc1 の式は \(\kappa\) が大きいときの主要項です。実際の格子は欠陥にピン止めされてゆがんでおり、そのおかげで超伝導線は、渦糸が流されてエネルギーを散逸することなく電流を運べます。',
 'Why is the flux quantum h/2e rather than h/e?','なぜ磁束量子は h/e ではなく h/2e なのですか？',
 r'Because the order parameter describes pairs of electrons with charge \(2e\). Going once around a vortex, the phase of \(\psi\) must change by \(2\pi\), and the London current vanishes far from the core only if \(2e\oint\mathbf A\cdot d\boldsymbol\ell=2\pi\hbar\), that is \(\Phi=h/2e\). The measured value, by Deaver and Fairbank and by Doll and Näbauer in 1961, was early direct evidence for Cooper pairing.',
 r'秩序パラメータが電荷 \(2e\) の電子の対を表すからです。渦糸を一周すると \(\psi\) の位相は \(2\pi\) 変わらなければならず、芯から遠くでロンドンの電流が消えるのは \(2e\oint\mathbf A\cdot d\boldsymbol\ell=2\pi\hbar\)、つまり \(\Phi=h/2e\) のときだけです。1961 年にディーバーとフェアバンク、ドールとネーバウアーが測った値は、クーパー対の初期の直接的な証拠になりました。',
 [p('kappa','κ = λ / ξ','κ = λ / ξ',2,100,1,60),p('b','Mean field B̄ / Hc2','平均磁場 B̄ / Hc2',0.0005,0.4,0.0005,0.003),p('lam','Penetration depth λ (nm)','侵入長 λ（nm）',50,500,10,300)])])
