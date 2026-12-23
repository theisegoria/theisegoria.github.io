# Addition by hand: nonlinear waves (exec'd by build.py). Lab 1 is 3D.
add_expansion('nonlinear-waves','Nonlinear waves: solitons, shocks and the return of energy','非線形の波：孤立波、衝撃波、そしてエネルギーの帰還',r"""In a linear wave every component travels independently, and two waves pass through each other by simple addition. Real waves are nonlinear: a taller part of a water wave moves faster than a lower one, so waves steepen. What happens next depends on what opposes the steepening.

Viscosity turns it into a shock, a thin front across which the wave jumps. Dispersion, which spreads short wavelengths apart, can balance it exactly and produce a solitary wave that keeps its shape forever, as John Scott Russell saw in 1834 when a wave from a stopped canal boat ran ahead of him for two miles.

In 1965 Zabusky and Kruskal found that such waves collide and emerge intact, like particles, and named them solitons; in doing so they explained a puzzle Fermi, Pasta, Ulam and Tsingou had found ten years earlier, a chain of oscillators that refused to share its energy.

These experiments follow solitons through a collision in a wave flume, watch a hump of fluid break into a shock, and see that energy come back.""",r"""線形の波では、どの成分も独立に進み、二つの波は単に足し合わさって互いを通り抜けます。現実の波は非線形です。水の波の高い部分は低い部分より速く進むので、波は切り立っていきます。その先どうなるかは、切り立ちに何が逆らうかで決まります。

粘性は切り立ちを衝撃波、つまり波が跳ぶ薄い前線に変えます。短い波長を引き離す分散は切り立ちとちょうど釣り合い、形をいつまでも保つ孤立波を作ることがあります。1834 年、ジョン・スコット・ラッセルは、止まった運河船から生じた波が 3 km 以上も自分より先を走り続けるのを見ました。

1965 年、ザブスキーとクルスカルは、そのような波が粒子のように衝突して無傷で現れることを見つけ、ソリトンと名づけました。そうして彼らは、その 10 年前にフェルミ、パスタ、ウラム、ツィンゴウが見つけた謎、エネルギーを分け合おうとしない振動子の鎖を説明しました。

ここでの実験では、造波水路で孤立波の衝突を追い、流体の山が砕けて衝撃波になるのを見て、そのエネルギーが戻ってくるのを確かめます。""",'physics','Partial differential equations (the wave and heat equations), Fourier modes, ordinary differential equations','偏微分方程式（波動方程式と熱方程式）、フーリエモード、常微分方程式','N. J. Zabusky and M. D. Kruskal · Interaction of “solitons” in a collisionless plasma and the recurrence of initial states, Physical Review Letters 15, 240–243 (1965)','https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.15.240',[
L('kdv-solitons','1. Solitons: waves that collide like particles','1. ソリトン：粒子のように衝突する波',
 r"""Shallow water waves of small amplitude obey the Korteweg–de Vries equation \(u_t+6uu_x+u_{xxx}=0\). The term \(6uu_x\) steepens the wave; \(u_{xxx}\) disperses it. A single soliton \(u=\frac{k^2}{2}\operatorname{sech}^2\frac{k(x-k^2t)}{2}\) balances them: height \(k^2/2\), speed \(k^2\), width \(\sim1/k\), so taller solitons are narrower and faster.

Try: Watch the fast soliton catch the slow one, and compare where each ends up with where it would have been.

Hirota’s exact two-soliton solution shows what happens when the fast one catches the slow one. The two merge, exchange their identities, and separate again with their original shapes and speeds. The only trace of the collision is a jump in position: the fast soliton ends up ahead of where it would have been, the slow one behind.""",
 r"""振幅の小さな浅水波は、コルテヴェーグ・ド・フリース方程式 \(u_t+6uu_x+u_{xxx}=0\) に従います。\(6uu_x\) の項は波を切り立たせ、\(u_{xxx}\) は波を分散させます。一つのソリトン \(u=\frac{k^2}{2}\operatorname{sech}^2\frac{k(x-k^2t)}{2}\) はこれらを釣り合わせていて、高さ \(k^2/2\)、速さ \(k^2\)、幅 \(\sim1/k\) です。したがって高いソリトンほど細く、速くなります。

試す：速いソリトンが遅いソリトンに追いつく様子を見て、衝突後の位置を本来いるはずの位置と比べてください。

広田の厳密な 2 ソリトン解は、速いほうが遅いほうに追いついたとき何が起こるかを示します。二つは一つになり、正体を入れかえ、元の形と速さで再び離れます。衝突の痕跡は位置の飛びだけで、速いソリトンは本来いるはずの場所より前に、遅いソリトンは後ろに来ます。""",
 [('Two-soliton solution','2 ソリトン解',r"u=2\,\partial_x^2\ln\tau"),
  ('Its ingredients','その成分',r"\begin{aligned}\tau&=1+e^{\eta_1}+e^{\eta_2}+A\,e^{\eta_1+\eta_2}\\\eta_i&=k_ix-k_i^3t\\A&=\Bigl(\frac{k_1-k_2}{k_1+k_2}\Bigr)^2\end{aligned}"),
  ('Jumps in position','位置の飛び',r"\begin{aligned}\delta_1&=+\frac{2}{k_1}\ln\frac{k_1+k_2}{k_1-k_2}\\\delta_2&=-\frac{2}{k_2}\ln\frac{k_1+k_2}{k_1-k_2}\end{aligned}")],
 r'With \(k_1=1.4\) and \(k_2=0.8\) the solitons have speeds 1.96 and 0.64 and heights 0.98 and 0.32. The interaction coefficient is \(A=(0.6/2.2)^2=0.0744\) and \(\ln(2.2/0.6)=1.299\), so the fast soliton is pushed forward by \(\frac{2}{1.4}\times1.299=1.856\) and the slow one back by \(\frac{2}{0.8}\times1.299=3.248\). The slow soliton, being broader, is displaced further. At the moment of overlap the peak is lower than the taller soliton alone, not the sum of the two.',
 r'\(k_1=1.4\)、\(k_2=0.8\) のとき、二つのソリトンの速さは 1.96 と 0.64、高さは 0.98 と 0.32 です。相互作用の係数は \(A=(0.6/2.2)^2=0.0744\)、\(\ln(2.2/0.6)=1.299\) なので、速いソリトンは \(\frac{2}{1.4}\times1.299=1.856\) だけ前へ押し出され、遅いほうは \(\frac{2}{0.8}\times1.299=3.248\) だけ後ろへ下がります。幅の広い遅いソリトンのほうが大きくずれます。重なった瞬間の頂上は、二つの和ではなく、高いソリトン単独より低くなります。',
 r'The equation is written in scaled units; for water of depth \(h\) the physical soliton of height \(a\) travels at \(\sqrt{g(h+a)}\) and has width of order \(h\sqrt{h/a}\). KdV holds for long waves of small amplitude moving in one direction, and the heights in the 3D flume are exaggerated for visibility. The dashed curve adds the two solitons at their shifted positions, which is the solution far from the collision but not during it.',
 r'方程式は尺度を直した単位で書いています。深さ \(h\) の水では、高さ \(a\) の実際のソリトンは \(\sqrt{g(h+a)}\) で進み、幅は \(h\sqrt{h/a}\) 程度です。KdV が成り立つのは、一方向に進む振幅の小さな長い波です。3D の水路では、見やすいように高さを誇張しています。破線は二つのソリトンをずれた位置で足したもので、衝突から遠いところでは解になりますが、衝突の最中にはなりません。',
 'Why are taller solitons faster?','高いソリトンほど速いのはなぜですか？',
 r'In \(u_t+6uu_x+u_{xxx}=0\) the local speed of the nonlinear term is \(6u\), so a taller wave is carried faster. Balancing this against dispersion fixes the shape \(\frac{k^2}{2}\operatorname{sech}^2\) and ties the speed to the height: \(c=k^2=2\times\text{height}\).',
 r'\(u_t+6uu_x+u_{xxx}=0\) の非線形項による局所的な速さは \(6u\) なので、高い波ほど速く運ばれます。これを分散と釣り合わせると形 \(\frac{k^2}{2}\operatorname{sech}^2\) が決まり、速さは高さと結びつきます：\(c=k^2=2\times\text{高さ}\)。',
 [p('k1',r'Fast soliton \(k_1\)',r'速いソリトン \(k_1\)',0.6,2,0.05,1.4),p('k2',r'Slow soliton \(k_2\)',r'遅いソリトン \(k_2\)',0.3,1.5,0.05,0.8)]),
L('burgers-shock','2. Burgers’ equation: how a wave breaks','2. バーガース方程式：波が砕けるしくみ',
 r"""Drop the dispersion and keep the steepening: \(u_t+uu_x=0\). Each value of \(u\) is carried at speed \(u\) along a straight characteristic, so the top of a hump overtakes its front.

Try: Lower the viscosity and watch the front of the shock grow thinner.

The profile steepens until, at the breaking time \(t^*=1/\max(-u_0^{\prime})\), its slope becomes infinite and the characteristics cross; past that the inviscid solution would be three-valued. A little viscosity, \(u_t+uu_x=\nu u_{xx}\), resolves the crossing into a shock. The Cole–Hopf transformation \(u=-2\nu\,\partial_x\ln\varphi\) turns Burgers’ equation into the heat equation for \(\varphi\), so the viscous solution is known exactly for any initial hump.""",
 r"""分散を取り除き、切り立ちだけを残すと \(u_t+uu_x=0\) です。\(u\) の各値は、まっすぐな特性曲線に沿って速さ \(u\) で運ばれるので、山の頂上が前のほうを追い越します。

試す：粘性を小さくして、衝撃波の前線が薄くなる様子を見てください。

形は切り立ち続け、砕波の時刻 \(t^*=1/\max(-u_0^{\prime})\) で傾きが無限大になって特性曲線が交わります。その先では非粘性の解は 3 価になってしまいます。わずかな粘性 \(u_t+uu_x=\nu u_{xx}\) が交差を衝撃波に変えます。コール・ホップ変換 \(u=-2\nu\,\partial_x\ln\varphi\) はバーガース方程式を \(\varphi\) の熱方程式に変えるので、どんな初めの山についても粘性のある解が厳密にわかります。""",
 [("Burgers' equation",'バーガース方程式',r"u_t+uu_x=\nu u_{xx}"),
  ('Characteristics','特性曲線',r"x=s+u_0(s)\,t\ \ (\nu=0)"),
  ('Breaking time','砕波の時刻',r"t^*=\frac{1}{\max_s(-u_0'(s))}"),
  ('Cole–Hopf transformation','コール・ホップ変換',r"\begin{aligned}u&=-2\nu\frac{\varphi_x}{\varphi}\\\varphi_t&=\nu\varphi_{xx}\end{aligned}"),
  ('Shock speed','衝撃波の速さ',r"s=\frac{u_L+u_R}{2}")],
 r'For \(u_0=a\,e^{-x^2}\) the steepest downslope is at \(x=1/\sqrt2\), where \(-u_0^{\prime}=\sqrt2\,a\,e^{-1/2}\). With \(a=1\) the wave breaks at \(t^*=\sqrt e/\sqrt2=1.166\). A shock with \(u_L=0.8\) behind and \(u_R=0\) ahead moves at the Rankine–Hugoniot speed \((0.8+0)/2=0.4\), half the speed of the fluid behind it, whatever the viscosity; viscosity only sets its thickness, roughly \(4\nu/(u_L-u_R)\).',
 r'\(u_0=a\,e^{-x^2}\) では、最も急な下り坂は \(x=1/\sqrt2\) にあり、そこで \(-u_0^{\prime}=\sqrt2\,a\,e^{-1/2}\) です。\(a=1\) なら波は \(t^*=\sqrt e/\sqrt2=1.166\) で砕けます。後ろが \(u_L=0.8\)、前が \(u_R=0\) の衝撃波は、粘性によらずランキン・ユゴニオの速さ \((0.8+0)/2=0.4\) で、つまり後ろの流体の半分の速さで動きます。粘性が決めるのはその厚さだけで、およそ \(4\nu/(u_L-u_R)\) です。',
 r'Burgers’ equation is a model, not the equations of gas dynamics, but it captures their essential balance of steepening and diffusion. The Rankine–Hugoniot speed follows from conserving \(\int u\,dx\); the steepest slope and the jump are read from the computed profile, so they depend slightly on the plotting resolution. The viscous solution is computed exactly by quadrature of the Cole–Hopf integral.',
 r'バーガース方程式は気体力学の方程式そのものではなくモデルですが、切り立ちと拡散の本質的な釣り合いをとらえています。ランキン・ユゴニオの速さは \(\int u\,dx\) の保存から導かれます。最大の傾きと飛びは計算した形から読み取るので、作図の分解能にわずかによります。粘性のある解は、コール・ホップの積分を数値積分して厳密に求めています。',
 'Why does the shock move at the average of the two speeds?','衝撃波が二つの速さの平均で動くのはなぜですか？',
 r'Burgers’ equation conserves \(\int u\,dx\) with flux \(u^2/2\). A jump moving at speed \(s\) must take in exactly what the fluxes deliver: \(s(u_L-u_R)=\frac{u_L^2}{2}-\frac{u_R^2}{2}\), so \(s=\frac{u_L+u_R}{2}\).',
 r'バーガース方程式は流束 \(u^2/2\) で \(\int u\,dx\) を保存します。速さ \(s\) で動く飛びは、流束が運び込む量をちょうど受け入れなければならないので \(s(u_L-u_R)=\frac{u_L^2}{2}-\frac{u_R^2}{2}\)、すなわち \(s=\frac{u_L+u_R}{2}\) です。',
 [p('a',r'Hump height \(a\)',r'山の高さ \(a\)',0.5,2,0.05,1),p('nu',r'Viscosity \(\nu\)',r'粘性 \(\nu\)',0.005,0.2,0.005,0.02),p('t',r'Time \(t\)',r'時刻 \(t\)',0,4,0.01,2)]),
L('fput-recurrence','3. Fermi–Pasta–Ulam–Tsingou: energy that comes back','3. フェルミ・パスタ・ウラム・ツィンゴウ：戻ってくるエネルギー',
 r"""In 1955, on one of the first computers, Fermi, Pasta, Ulam and Tsingou simulated a chain of masses joined by springs with a small quadratic nonlinearity, expecting it to thermalize: energy put into the lowest mode should spread evenly over all the modes. It did not. The energy moved into the next few modes and then, after about 157 periods of the lowest mode, almost all of it returned.

Try: Let the chain run and watch the energy leave the lowest mode and come back.

Zabusky and Kruskal later showed that the long-wave limit of the chain is the KdV equation: the initial sine wave breaks up into solitons, which travel around the chain, pass through each other, and briefly reassemble the original shape.""",
 r"""1955 年、最初期のコンピュータの一台で、フェルミ、パスタ、ウラム、ツィンゴウは、わずかな 2 次の非線形性をもつばねでつながれた質点の鎖を計算しました。彼らは鎖が熱平衡化する、つまり最低次のモードに入れたエネルギーがすべてのモードに均等に広がると予想しました。そうはなりませんでした。エネルギーは次のいくつかのモードに移り、最低次モードの約 157 周期ののち、ほとんどすべてが戻ってきたのです。

試す：鎖を動かし、エネルギーが最低次のモードを離れて戻ってくる様子を見てください。

のちにザブスキーとクルスカルは、この鎖の長波長極限が KdV 方程式であることを示しました。初めの正弦波はソリトンに分かれ、それらが鎖を往復し、互いを通り抜け、つかの間元の形を組み立て直すのです。""",
 [('Equation of motion','運動方程式',r"\begin{aligned}\ddot x_j={}&(x_{j+1}-2x_j+x_{j-1})\\&\quad\bigl[1+\alpha(x_{j+1}-x_{j-1})\bigr]\end{aligned}"),
  ('Fixed ends','固定端',r"x_0=x_{N+1}=0"),
  ('Modes','モード',r"Q_k=\sqrt{\tfrac{2}{N+1}}\sum_j x_j\sin\frac{jk\pi}{N+1}"),
  ('Frequency and energy of a mode','モードの振動数とエネルギー',r"\begin{aligned}\omega_k&=2\sin\frac{k\pi}{2(N+1)}\\E_k&=\tfrac12\bigl(\dot Q_k^2+\omega_k^2Q_k^2\bigr)\end{aligned}")],
 r'With \(N=32\), \(\alpha=0.25\) and an initial displacement \(x_j=\sin(j\pi/33)\), the chain holds energy 0.0747. The lowest mode has \(\omega_1=2\sin(\pi/66)=0.0952\), a period of 66.0. At its lowest, near \(t\approx6900\), mode 1 keeps only about 8% of the energy; at \(t\approx10\,200\), about 154 periods, it has 98% of the energy back. With \(\alpha=0\) the modes are exactly independent and nothing moves at all.',
 r'\(N=32\)、\(\alpha=0.25\)、初めの変位 \(x_j=\sin(j\pi/33)\) のとき、鎖のエネルギーは 0.0747 です。最低次モードは \(\omega_1=2\sin(\pi/66)=0.0952\)、周期は 66.0 です。モード 1 のエネルギーは最も少ないとき、\(t\approx6900\) 付近で全体の約 8% しかありませんが、\(t\approx10\,200\)、約 154 周期で 98% を取り戻します。\(\alpha=0\) ではモードは厳密に独立で、何も移りません。',
 r'The recurrence is not exact and is not the end of the story: over much longer times, or at higher energies, the chain does slowly approach equipartition, and super-recurrences occur on longer scales. The motion is integrated with the velocity Verlet method, step 0.1, which conserves energy to high accuracy over these times. The displacements of the chain are drawn greatly magnified.',
 r'再帰は厳密ではなく、話はここで終わりません。はるかに長い時間や、より高いエネルギーでは、鎖はゆっくりと等分配に近づき、より長い尺度で超再帰も起こります。運動は刻み 0.1 の速度ベルレ法で積分していて、この時間の範囲ではエネルギーを高い精度で保ちます。鎖の変位は大きく拡大して描いています。',
 'Why does the energy return instead of spreading out?','エネルギーが広がらずに戻ってくるのはなぜですか？',
 r'Because the chain is close to an integrable system. Its long-wave dynamics is the KdV equation, whose solitons keep their identities through collisions, so the motion is quasi-periodic rather than chaotic and the initial state is approximately revisited. Chaos and thermalization set in only at higher energies or much longer times.',
 r'鎖が可積分系に近いからです。その長波長のダイナミクスは KdV 方程式で、そのソリトンは衝突しても正体を保つので、運動はカオス的ではなく準周期的になり、初めの状態にほぼ戻ってきます。カオスと熱平衡化が起こるのは、より高いエネルギーか、はるかに長い時間のときだけです。',
 [p('alpha',r'Nonlinearity \(\alpha\)',r'非線形性 \(\alpha\)',0,0.5,0.01,0.25),p('amp',r'Initial amplitude \(A\)',r'初めの振幅 \(A\)',0.25,2,0.05,1)])])
