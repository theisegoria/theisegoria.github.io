# Addition by hand: the Fourier transform (exec'd by build.py). Lab 3 is 3D.
add_expansion('fourier-transform','The Fourier transform: Plancherel, uncertainty and Poisson summation','フーリエ変換：プランシュレルの定理、不確定性原理、ポアソン和公式',r"""The Fourier transform writes a function on the line as a superposition of pure frequencies, \(f(x)=\int\hat f(\xi)e^{2\pi ix\xi}\,d\xi\), and in doing so turns differentiation into multiplication, convolution into a product and translation into a phase. With the convention \(\hat f(\xi)=\int f(x)e^{-2\pi ix\xi}\,dx\) no factors of \(2\pi\) are left over: the transform of \(e^{-\pi x^2}\) is itself, and the inversion formula has the same shape as the transform.

Defined first on integrable functions, the transform extends by Plancherel's theorem to a unitary map of \(L^2(\mathbb R)\) onto itself, \(\|\hat f\|_2=\|f\|_2\), so energy is the same whether it is counted in time or in frequency; this is the continuous form of Parseval's identity for Fourier series. Three facts organize what the transform does. Scaling: compressing \(f\) by a factor \(a\) stretches \(\hat f\) by \(a\), and the uncertainty principle makes the trade-off sharp, \(\sigma_x\sigma_\xi\ge\tfrac1{4\pi}\), with equality only for Gaussians; in quantum mechanics, with \(p=h\xi\), this is Heisenberg's \(\Delta x\,\Delta p\ge\hbar/2\).

Smoothness and decay: each derivative of \(f\) buys a factor \(1/\xi\) of decay in \(\hat f\), so jumps give slowly decaying transforms and analytic functions give exponentially small ones. Sampling: summing the translates of \(f\) over the integers produces a periodic function whose Fourier coefficients are the samples \(\hat f(k)\), the Poisson summation formula, which underlies the sampling theorem, aliasing and the functional equation of the Riemann zeta function.

In two dimensions the transform of an aperture is its far-field diffraction pattern. The experiments squeeze Gaussians, boxes and chirps against the uncertainty bound, verify Poisson summation and Jacobi's theta identity to machine precision, and compute the diffraction pattern of an aperture by FFT as a surface, with the energies on the two sides read out equal.""",r"""フーリエ変換は、直線上の関数を純粋な周波数の重ね合わせ \(f(x)=\int\hat f(\xi)e^{2\pi ix\xi}\,d\xi\) として書き表し、それによって微分を掛け算に、畳み込みを積に、平行移動を位相に変えます。\(\hat f(\xi)=\int f(x)e^{-2\pi ix\xi}\,dx\) という規約では \(2\pi\) の因子が残りません。\(e^{-\pi x^2}\) の変換はそれ自身で、反転公式は変換と同じ形をしています。

変換はまず可積分関数の上で定義され、プランシュレルの定理によって \(L^2(\mathbb R)\) からそれ自身へのユニタリ写像 \(\|\hat f\|_2=\|f\|_2\) に拡張されます。エネルギーは時間で数えても周波数で数えても同じで、これはフーリエ級数のパーセバルの等式の連続版です。変換の働きは 3 つの事実で整理できます。縮尺：\(f\) を \(a\) 倍に縮めると \(\hat f\) は \(a\) 倍に伸び、不確定性原理はこの交換を \(\sigma_x\sigma_\xi\ge\tfrac1{4\pi}\) と精密にします。等号はガウス関数のときだけです。量子力学で \(p=h\xi\) とおくと、これはハイゼンベルクの \(\Delta x\,\Delta p\ge\hbar/2\) です。

滑らかさと減衰：\(f\) の導関数が 1 つ増えるごとに \(\hat f\) の減衰に \(1/\xi\) の因子が加わるので、跳びがあると変換はゆっくり減衰し、解析関数の変換は指数的に小さくなります。標本化：\(f\) を整数ずつ平行移動して足すと周期関数ができ、そのフーリエ係数は標本 \(\hat f(k)\) です。これがポアソン和公式で、標本化定理、エイリアシング、リーマンゼータ関数の関数等式の土台です。

2 次元では、開口の変換がその遠方での回折像になります。ここでの実験では、ガウス関数、箱型、チャープを不確定性の下限に押しつけ、ポアソン和公式とヤコビのテータ恒等式を計算機の精度で確かめ、開口の回折像を FFT で曲面として計算して、両側のエネルギーが等しいことを読み取ります。""",'analysis',r'Fourier series; multiple integrals and the Gaussian integral; complex exponentials; \(L^2\) and inner products',r'フーリエ級数、重積分とガウス積分、複素指数関数、\(L^2\) と内積','B. Osgood · Lectures on the Fourier Transform and its Applications (Stanford EE261)','https://see.stanford.edu/Course/EE261',[
L('ft-uncertainty','1. Transform pairs and the uncertainty principle','1. 変換の対と不確定性原理',
 r"""The scaling rule is the heart of the matter: if \(g(x)=f(x/s)\) then \(\hat g(\xi)=s\hat f(s\xi)\), so a function stretched by a factor \(s\) has a transform squeezed by the same factor. The uncertainty principle turns this into an inequality.

Try: Drag the gold point on \(f\) or on the time-frequency plane to change \(s\).

Measure the spread of \(f\) by \(\sigma_x^2=\int x^2|f|^2/\int|f|^2\) and the spread of \(\hat f\) by \(\sigma_\xi^2=\int\xi^2|\hat f|^2/\int|\hat f|^2\). Since \(\widehat{f'}(\xi)=2\pi i\xi\hat f(\xi)\), Plancherel gives \(\int\xi^2|\hat f|^2=\tfrac1{4\pi^2}\int|f'|^2\); integrating \(\tfrac{d}{dx}|f|^2\) against \(x\) by parts and applying Cauchy–Schwarz then gives \(\sigma_x\sigma_\xi\ge\tfrac1{4\pi}\). Equality in Cauchy–Schwarz forces \(f'\) to be a multiple of \(xf\), which is the Gaussian.

The experiment shows five families with their exact transforms. The Gaussian \(e^{-\pi x^2/s^2}\) transforms to \(s\,e^{-\pi s^2\xi^2}\) and sits on the bound for every \(s\). The box \(\mathbf 1_{|x|\le s/2}\) transforms to \(s\operatorname{sinc}(s\xi)\), with \(\operatorname{sinc}u=\sin(\pi u)/(\pi u)\); its jumps make \(|\hat f|^2\) decay only like \(1/\xi^2\), so \(\sigma_\xi\) is infinite. The tent is the box convolved with itself and transforms to \(s\operatorname{sinc}^2(s\xi)\), at \(\sqrt{6/5}\) times the bound. The two-sided exponential \(e^{-|x|/s}\) transforms to the Lorentzian \(2s/(1+(2\pi s\xi)^2)\), at \(\sqrt2\) times the bound.

Each family keeps the same ratio to the bound whatever \(s\) is, because scaling multiplies \(\sigma_x\) and divides \(\sigma_\xi\) by the same factor, so in the time-frequency plane on log scales every family is a line parallel to the bound. The chirped Gaussian \(e^{-\pi x^2/s^2}e^{i\pi cx^2}\) breaks this: \(|f|\) is the Gaussian, but the instantaneous frequency \(cx\) sweeps across a band, and \(\sigma_x\sigma_\xi=\tfrac1{4\pi}\sqrt{1+c^2s^4}\). This is the principle behind chirped pulses in radar and in ultrafast lasers, which are stretched in time by a chirp and recompressed.""",
 r"""肝心なのは縮尺の規則です。\(g(x)=f(x/s)\) なら \(\hat g(\xi)=s\hat f(s\xi)\) なので、\(s\) 倍に広げた関数の変換は同じ倍率だけ細くなります。不確定性原理はこれを不等式にします。

試す：\(f\) の上か時間・周波数平面の上の金色の点をドラッグして \(s\) を変えてみてください。

\(f\) の広がりを \(\sigma_x^2=\int x^2|f|^2/\int|f|^2\)、\(\hat f\) の広がりを \(\sigma_\xi^2=\int\xi^2|\hat f|^2/\int|\hat f|^2\) で測ります。\(\widehat{f'}(\xi)=2\pi i\xi\hat f(\xi)\) なので、プランシュレルの定理から \(\int\xi^2|\hat f|^2=\tfrac1{4\pi^2}\int|f'|^2\) です。\(\tfrac{d}{dx}|f|^2\) を \(x\) に対して部分積分し、コーシー–シュワルツの不等式を使うと \(\sigma_x\sigma_\xi\ge\tfrac1{4\pi}\) が得られます。コーシー–シュワルツの等号条件は \(f'\) が \(xf\) の定数倍であることを強制し、それがガウス関数です。

実験では 5 つの族を厳密な変換とともに示します。ガウス関数 \(e^{-\pi x^2/s^2}\) は \(s\,e^{-\pi s^2\xi^2}\) に変換され、どの \(s\) でも下限の上にあります。箱型 \(\mathbf 1_{|x|\le s/2}\) は \(\operatorname{sinc}u=\sin(\pi u)/(\pi u)\) として \(s\operatorname{sinc}(s\xi)\) に変換されます。跳びのせいで \(|\hat f|^2\) は \(1/\xi^2\) のようにしか減衰しないので、\(\sigma_\xi\) は無限大です。山形は箱型の自己畳み込みで \(s\operatorname{sinc}^2(s\xi)\) に変換され、下限の \(\sqrt{6/5}\) 倍です。両側指数関数 \(e^{-|x|/s}\) はローレンツ関数 \(2s/(1+(2\pi s\xi)^2)\) に変換され、下限の \(\sqrt2\) 倍です。

どの族も \(s\) によらず下限との比が同じです。縮尺は \(\sigma_x\) に掛けるのと同じ因子で \(\sigma_\xi\) を割るので、対数目盛の時間・周波数平面ではどの族も下限に平行な直線になります。チャープしたガウス関数 \(e^{-\pi x^2/s^2}e^{i\pi cx^2}\) はこれを破ります。\(|f|\) はガウス関数ですが、瞬時周波数 \(cx\) が帯域を掃引し、\(\sigma_x\sigma_\xi=\tfrac1{4\pi}\sqrt{1+c^2s^4}\) となります。これはレーダーや超短パルスレーザーのチャープパルスの原理で、パルスはチャープで時間的に引き伸ばされてから再び圧縮されます。""",
 [('Fourier transform','フーリエ変換',r"\hat f(\xi)=\int_{-\infty}^{\infty}f(x)\,e^{-2\pi ix\xi}\,dx"),
  ('Scaling rule','縮尺の規則',r"f(x/s)\ \longmapsto\ s\hat f(s\xi)"),
  ('Uncertainty principle','不確定性原理',r"\sigma_x\,\sigma_\xi\ \ge\ \frac1{4\pi}")],
 r"For the Gaussian with \(s=1\), \(f=\hat f=e^{-\pi x^2}\) and \(\sigma_x=\sigma_\xi=1/\sqrt{4\pi}\approx0.28209\), so the product is exactly \(\tfrac1{4\pi}\approx0.079577\). For the tent with \(s=1\), \(\sigma_x=1/\sqrt{10}\approx0.31623\) and \(\sigma_\xi=\sqrt3/(2\pi)\approx0.27566\), so the product is \(0.087173\), or \(\sqrt{6/5}\approx1.0954\) times the bound. Chirping the \(s=1\) Gaussian at \(c=2\) leaves \(\sigma_x\) unchanged and multiplies \(\sigma_\xi\) by \(\sqrt5\).",
 r"\(s=1\) のガウス関数では \(f=\hat f=e^{-\pi x^2}\)、\(\sigma_x=\sigma_\xi=1/\sqrt{4\pi}\approx0.28209\) なので、積はちょうど \(\tfrac1{4\pi}\approx0.079577\) です。\(s=1\) の山形では \(\sigma_x=1/\sqrt{10}\approx0.31623\)、\(\sigma_\xi=\sqrt3/(2\pi)\approx0.27566\) なので、積は \(0.087173\)、つまり下限の \(\sqrt{6/5}\approx1.0954\) 倍です。\(s=1\) のガウス関数を \(c=2\) でチャープさせると、\(\sigma_x\) は変わらず \(\sigma_\xi\) が \(\sqrt5\) 倍になります。",
 r"Conventions differ: with \(\hat f(\omega)=\int f e^{-i\omega x}\,dx\) the bound reads \(\sigma_x\sigma_\omega\ge\tfrac12\) and Plancherel acquires a factor \(2\pi\). The spreads here are standard deviations of \(|f|^2\) and \(|\hat f|^2\) about their centers, which are \(0\) for every family shown. A finite \(\sigma_\xi\) requires \(f'\in L^2\), which the box fails.",
 r"規約は人によって違います。\(\hat f(\omega)=\int f e^{-i\omega x}\,dx\) とすると下限は \(\sigma_x\sigma_\omega\ge\tfrac12\) となり、プランシュレルの定理に \(2\pi\) の因子がつきます。ここでの広がりは \(|f|^2\) と \(|\hat f|^2\) の中心のまわりの標準偏差で、示したどの族でも中心は \(0\) です。\(\sigma_\xi\) が有限であるには \(f'\in L^2\) が必要で、箱型はこれを満たしません。",
 r'If \(f\) is compressed to half its width, what happens to \(\sigma_x\), \(\sigma_\xi\) and their product?',r'\(f\) を幅の半分に縮めると、\(\sigma_x\)、\(\sigma_\xi\) とその積はどうなりますか？',
 r"\(\sigma_x\) halves and \(\sigma_\xi\) doubles, by the scaling rule \(f(2x)\mapsto\tfrac12\hat f(\xi/2)\), so the product is unchanged. Only a change of shape can move it, never below \(\tfrac1{4\pi}\).",
 r"縮尺の規則 \(f(2x)\mapsto\tfrac12\hat f(\xi/2)\) により \(\sigma_x\) は半分に、\(\sigma_\xi\) は 2 倍になるので、積は変わりません。積を動かせるのは形の変化だけで、それも \(\tfrac1{4\pi}\) より下には決して行きません。",
 [c('shape','Shape','形',0,4,1,0,[['Gaussian','ガウス'],['Box','箱型'],['Tent','山形'],['Exponential','指数'],['Chirp','チャープ']]),p('s',r'Width \(s\)',r'幅 \(s\)',0.2,2.5,0.05,1),p('c',r'Chirp rate \(c\)',r'チャープ率 \(c\)',0,6,0.25,2)]),
L('ft-poisson','2. Poisson summation and the theta function','2. ポアソン和公式とテータ関数',
 r"""Take a function \(f\) on the line that decays fast, and wrap it around the circle by summing its integer translates: \(F(x)=\sum_{n\in\mathbb Z}f(x+n)\) has period \(1\). Its Fourier coefficients are \(\int_0^1F(x)e^{-2\pi ikx}\,dx=\sum_n\int_n^{n+1}f(x)e^{-2\pi ikx}\,dx=\hat f(k)\), because the pieces of the integral over the translates reassemble into one integral over the line.

Try: Drag the gold point to move \(x\), change \(s\) to shift the burden from one side to the other, and press Play to build the frequency side term by term.

So the Fourier series of \(F\) is \(\sum_k\hat f(k)e^{2\pi ikx}\), and that is the Poisson summation formula: periodizing in space is the same as sampling in frequency. Read the other way, sampling a function at the integers periodizes its transform, which is aliasing, and the sampling theorem is the statement that a band-limited function's periodized transform has no overlapping copies to confuse.

With the Gaussian \(f(x)=e^{-\pi x^2/s^2}\), \(\hat f(\xi)=s\,e^{-\pi s^2\xi^2}\), the two sides trade their speeds of convergence. A narrow Gaussian (small \(s\)) has translates that hardly overlap, so a couple of terms on the space side already give the sum, while its transform is wide and the frequency side needs many terms; a wide Gaussian is the reverse.

At \(x=0\) the formula becomes Jacobi's identity \(\theta(t)=t^{-1/2}\theta(1/t)\) for \(\theta(t)=\sum_ne^{-\pi n^2t}\) with \(t=1/s^2\). Riemann used exactly this identity, inside the Mellin transform \(\int_0^\infty(\theta(t)-1)t^{s/2-1}\,dt\), to prove the functional equation relating \(\zeta(s)\) and \(\zeta(1-s)\). The lower plot follows the error of each side as terms are added and shows both falling to the level of double precision, about \(10^{-16}\).""",
 r"""速く減衰する直線上の関数 \(f\) をとり、整数ずつの平行移動を足し合わせて円周に巻きつけます。\(F(x)=\sum_{n\in\mathbb Z}f(x+n)\) は周期 \(1\) をもちます。そのフーリエ係数は、平行移動した部分での積分が直線全体での 1 つの積分に組み上がるので、\(\int_0^1F(x)e^{-2\pi ikx}\,dx=\sum_n\int_n^{n+1}f(x)e^{-2\pi ikx}\,dx=\hat f(k)\) です。

試す：金色の点をドラッグして \(x\) を動かし、\(s\) を変えて負担を一方の側からもう一方へ移し、再生ボタンで周波数の側を 1 項ずつ組み立ててみてください。

したがって \(F\) のフーリエ級数は \(\sum_k\hat f(k)e^{2\pi ikx}\) で、これがポアソン和公式です。空間で周期化することは周波数で標本化することと同じなのです。逆に読めば、関数を整数点で標本化するとその変換が周期化され、それがエイリアシングです。標本化定理は、帯域制限された関数では周期化した変換の複製が重ならず、取り違えが起きないという主張です。

ガウス関数 \(f(x)=e^{-\pi x^2/s^2}\)、\(\hat f(\xi)=s\,e^{-\pi s^2\xi^2}\) では、両辺が収束の速さを交換します。細いガウス関数（小さい \(s\)）は平行移動がほとんど重ならないので、空間の側では 2、3 項で和が得られますが、変換は広いので周波数の側は多くの項を必要とします。広いガウス関数ではその逆です。

\(x=0\) では公式は、\(\theta(t)=\sum_ne^{-\pi n^2t}\)、\(t=1/s^2\) についてのヤコビの恒等式 \(\theta(t)=t^{-1/2}\theta(1/t)\) になります。リーマンはまさにこの恒等式をメリン変換 \(\int_0^\infty(\theta(t)-1)t^{s/2-1}\,dt\) の中で使い、\(\zeta(s)\) と \(\zeta(1-s)\) を結ぶ関数等式を証明しました。下の図は項を加えるごとの各側の誤差を追い、両方が倍精度の水準、約 \(10^{-16}\) まで下がることを示します。""",
 [('Poisson summation','ポアソン和公式',r"\sum_{n\in\mathbb Z}f(x+n)=\sum_{k\in\mathbb Z}\hat f(k)\,e^{2\pi ikx}"),
  ('Theta identity','テータ関数の恒等式',r"\sum_ne^{-\pi n^2t}=\frac1{\sqrt t}\sum_ke^{-\pi k^2/t}")],
 r"With \(s=0.6\) and \(x=0\): the space side is \(1+2e^{-\pi/0.36}+\dots=1.000324411080\), already exact to twelve digits with \(|n|\le1\). The frequency side is \(0.6\,(1+2e^{-0.36\pi}+2e^{-1.44\pi}+\dots)\), which gives \(0.6\), \(0.987263\), \(1.000279\), \(1.000324394\) with \(|k|\le0,1,2,3\) and reaches \(1.000324411080\) at \(|k|\le5\). So \(\theta(1/0.36)=0.6\,\theta(0.36)\).",
 r"\(s=0.6\)、\(x=0\) とします。空間の側は \(1+2e^{-\pi/0.36}+\dots=1.000324411080\) で、\(|n|\le1\) ですでに 12 桁正確です。周波数の側は \(0.6\,(1+2e^{-0.36\pi}+2e^{-1.44\pi}+\dots)\) で、\(|k|\le0,1,2,3\) で \(0.6\)、\(0.987263\)、\(1.000279\)、\(1.000324394\) となり、\(|k|\le5\) で \(1.000324411080\) に達します。したがって \(\theta(1/0.36)=0.6\,\theta(0.36)\) です。",
 r"Poisson summation needs both sides to converge: it holds for Schwartz functions and, more generally, when \(f\) and \(\hat f\) both decay like \(|x|^{-1-\delta}\), but it can fail for merely continuous integrable \(f\). With a period \(P\) instead of \(1\) the formula reads \(\sum_nf(x+nP)=\tfrac1P\sum_k\hat f(k/P)e^{2\pi ikx/P}\).",
 r"ポアソン和公式には両側の収束が必要です。シュワルツ関数では成り立ち、より一般に \(f\) と \(\hat f\) がともに \(|x|^{-1-\delta}\) のように減衰すれば成り立ちますが、単に連続で可積分なだけの \(f\) では成り立たないことがあります。周期が \(1\) でなく \(P\) なら、公式は \(\sum_nf(x+nP)=\tfrac1P\sum_k\hat f(k/P)e^{2\pi ikx/P}\) となります。",
 r'Why does sampling a signal too slowly create aliases?',r'信号の標本化が遅すぎるとエイリアスが生じるのはなぜですか？',
 r"Sampling at spacing \(h\) periodizes the transform with period \(1/h\) (Poisson summation with the roles of \(x\) and \(\xi\) exchanged). If \(\hat f\) extends beyond \(\pm\tfrac1{2h}\), the shifted copies overlap and high frequencies land on low ones, where nothing can separate them again.",
 r"間隔 \(h\) で標本化すると、変換が周期 \(1/h\) で周期化されます（\(x\) と \(\xi\) の役割を入れ替えたポアソン和公式）。\(\hat f\) が \(\pm\tfrac1{2h}\) の外まで広がっていると、ずらした複製が重なり、高い周波数が低い周波数に重なって、二度と分離できなくなります。",
 [p('s',r'Width \(s\) of the Gaussian',r'ガウス関数の幅 \(s\)',0.15,3,0.05,0.6),p('N',r'Terms \(N\) on each side',r'各側の項数 \(N\)',0,12,1,3)]),
L('ft-aperture','3. A 2D transform as a surface: diffraction and Plancherel','3. 曲面としての 2 次元変換：回折とプランシュレルの定理',
 r"""In two dimensions \(\hat f(\xi,\eta)=\iint f(x,y)e^{-2\pi i(x\xi+y\eta)}\,dx\,dy\), and the rules carry over: shrinking \(f\) by a factor in one direction stretches \(\hat f\) by that factor in the same direction, and Plancherel says \(\iint|f|^2=\iint|\hat f|^2\). Optics gives the transform a picture.

Try: Drag the edge of the aperture to resize it and watch the pattern contract as the aperture grows, drag the gold probe over the surface, and switch to the log scale to see the faint outer rings.

When a plane wave of wavelength \(\lambda\) passes through an opening \(A\) in a screen, the far-field (Fraunhofer) amplitude in the direction with angles \((\theta_x,\theta_y)\) is the Fourier transform of the aperture function \(f=\mathbf 1_A\) at \((\xi,\eta)=(\theta_x,\theta_y)/\lambda\), and the intensity seen on a distant wall is \(|\hat f|^2\). The surface in the experiment is that intensity, normalized by its central value.

For a square of side \(D\) the transform factors, \(\hat f=D^2\operatorname{sinc}(D\xi)\operatorname{sinc}(D\eta)\), and the pattern is a cross of fringes with zeros on the lines \(\xi=k/D\) and \(\eta=k/D\). For a circle of diameter \(D\) it is radial, \(\hat f=\tfrac{\pi D^2}4\cdot\tfrac{2J_1(\pi D\rho)}{\pi D\rho}\) with \(\rho=\sqrt{\xi^2+\eta^2}\): the Airy pattern, whose first dark ring at \(\rho=1.2197/D\) gives the Rayleigh limit \(\theta\approx1.22\lambda/D\) on the resolution of a telescope or a camera lens. A double slit adds interference fringes \(2\cos(\pi D\xi)\) under the envelope of a single slit, and an annulus, like a telescope with a central obstruction, moves light from the central peak into the rings.

The transform is computed by sampling the aperture on a \(256\times256\) grid of spacing \(\tfrac1{32}\) with each pixel holding the fraction of it that is open, applying the fast Fourier transform, and dividing out the transform of one pixel; the exact transform is drawn along the cut \(\eta=0\) and agrees with the samples to a fraction of a percent of the peak. The FFT satisfies the discrete Parseval identity exactly, so the two energies in the readout agree to rounding error.""",
 r"""2 次元では \(\hat f(\xi,\eta)=\iint f(x,y)e^{-2\pi i(x\xi+y\eta)}\,dx\,dy\) で、規則はそのまま引き継がれます。ある方向に \(f\) を縮めると \(\hat f\) は同じ方向に同じ倍率で伸び、プランシュレルの定理は \(\iint|f|^2=\iint|\hat f|^2\) を述べます。光学がこの変換に像を与えます。

試す：開口の縁をドラッグして大きさを変え、開口が大きくなると像が縮むのを見て、金色の探針を曲面の上でドラッグし、対数目盛に切り替えて外側の淡い環を見てください。

波長 \(\lambda\) の平面波がスクリーンの開口 \(A\) を通ると、角度 \((\theta_x,\theta_y)\) の方向への遠方（フラウンホーファー）振幅は、開口関数 \(f=\mathbf 1_A\) のフーリエ変換の \((\xi,\eta)=(\theta_x,\theta_y)/\lambda\) での値で、遠くの壁に見える強度は \(|\hat f|^2\) です。実験の曲面はこの強度を中心の値で正規化したものです。

一辺 \(D\) の正方形では変換が積に分かれて \(\hat f=D^2\operatorname{sinc}(D\xi)\operatorname{sinc}(D\eta)\) となり、像は直線 \(\xi=k/D\)、\(\eta=k/D\) 上に零点をもつ十字形の縞になります。直径 \(D\) の円では動径方向だけに依存し、\(\rho=\sqrt{\xi^2+\eta^2}\) として \(\hat f=\tfrac{\pi D^2}4\cdot\tfrac{2J_1(\pi D\rho)}{\pi D\rho}\) です。これがエアリー像で、\(\rho=1.2197/D\) の最初の暗環が、望遠鏡やカメラレンズの分解能のレイリー限界 \(\theta\approx1.22\lambda/D\) を与えます。二重スリットでは単スリットの包絡線の下に干渉縞 \(2\cos(\pi D\xi)\) が加わり、中央を遮蔽した望遠鏡のような輪帯開口では、中央の山の光が環へ移ります。

変換は、開口を間隔 \(\tfrac1{32}\) の \(256\times256\) の格子で標本化し（各画素には開いている割合を入れます）、高速フーリエ変換を施し、1 画素の変換で割って計算しています。厳密な変換を切り口 \(\eta=0\) に沿って描いてあり、標本とは山の高さの 1% 未満の差で一致します。FFT は離散版のパーセバルの等式を厳密に満たすので、読み取り欄の 2 つのエネルギーは丸め誤差の範囲で一致します。""",
 [('Transform in two dimensions','2 次元の変換',r"\begin{aligned}&\hat f(\xi,\eta)\\&\quad=\iint f(x,y)\,e^{-2\pi i(x\xi+y\eta)}\,dx\,dy\end{aligned}"),
  ('Equal energies','エネルギーの一致',r"\iint|f|^2=\iint|\hat f|^2"),
  ('Transform of a disc','円板の変換',r"\hat f=\frac{\pi D^2}{4}\cdot\frac{2J_1(\pi D\rho)}{\pi D\rho}")],
 r"For a circular aperture of diameter \(D=1\), \(\hat f(0,0)\) is the area \(\pi/4\approx0.7854\) and the first zero of \(J_1\), at \(3.8317\), puts the first dark ring at \(\rho=3.8317/\pi\approx1.2197\). For a square of side \(1\) the central maximum is bounded by the zeros at \(\xi=\pm1\) and \(\eta=\pm1\). Halving the aperture doubles every one of these distances and divides the peak intensity, \(\text{area}^2\), by \(16\).",
 r"直径 \(D=1\) の円形開口では \(\hat f(0,0)\) は面積 \(\pi/4\approx0.7854\) で、\(J_1\) の最初の零点 \(3.8317\) により最初の暗環は \(\rho=3.8317/\pi\approx1.2197\) にあります。一辺 \(1\) の正方形では、中央の極大は \(\xi=\pm1\)、\(\eta=\pm1\) の零点で囲まれます。開口を半分にすると、これらの距離はすべて 2 倍になり、山の強度 \(\text{面積}^2\) は \(16\) 分の 1 になります。",
 r"The FFT computes a discrete transform of a sampled, periodically repeated aperture, so it approximates \(\hat f\) only well below the sampling limit \(\pm16\) here; the window shown stops at \(6\). Fraunhofer diffraction is the far-field limit, valid when the distance to the screen is much larger than \(D^2/\lambda\). The surface's heights are relative intensities, normalized to \(1\) at the center.",
 r"FFT は標本化して周期的に繰り返した開口の離散変換を計算するので、\(\hat f\) をよく近似するのは標本化の限界（ここでは \(\pm16\)）より十分低い周波数だけです。表示する範囲は \(6\) までにしています。フラウンホーファー回折は遠方の極限で、スクリーンまでの距離が \(D^2/\lambda\) より十分大きいときに成り立ちます。曲面の高さは中心で \(1\) に正規化した相対強度です。",
 r'Why does a larger telescope mirror give sharper star images?',r'大きな望遠鏡の鏡ほど星の像が鋭くなるのはなぜですか？',
 r"A star's image is the Airy pattern of the aperture, the transform of a disc of diameter \(D\), whose central spot has angular radius \(1.22\lambda/D\). Scaling the aperture up by a factor scales its transform down by the same factor, so doubling \(D\) halves the spot.",
 r"星の像は開口のエアリー像、つまり直径 \(D\) の円板の変換で、その中心の点の角半径は \(1.22\lambda/D\) です。開口をある倍率で大きくすると変換は同じ倍率で小さくなるので、\(D\) を 2 倍にすると点の大きさは半分になります。",
 [c('shape','Aperture','開口',0,3,1,0,[['Circle','円'],['Square','正方形'],['Double slit','二重スリット'],['Annulus','輪帯']]),p('D',r'Size \(D\)',r'大きさ \(D\)',0.4,1.6,0.05,1),c('scale','Height','高さ',0,1,1,1,[['Linear','線形'],['Log','対数']])])])
