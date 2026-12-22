# Addition by hand: scattering theory (exec'd by build.py). Lab 1 is 3D.
add_expansion('scattering-theory','Scattering: learning structure by throwing things','散乱理論：ぶつけて構造を知る',r"""Almost everything known about the inside of atoms, nuclei and protons was learned by throwing something at them and counting where it went. The pattern of deflections is a fingerprint of the force and of the shape of the target: a hard point flings a few projectiles straight back, a soft cloud only nudges them, and an object with a sharp edge leaves dark rings at definite angles, like light through a pinhole.

Scattering theory turns those counts into a picture. Classically it is the map from impact parameter to angle; in quantum mechanics each angular momentum carries its own phase shift, and when the potential is weak the scattered wave is simply the Fourier transform of the target.

These experiments repeat Rutherford’s discovery of the nucleus with a beam of alpha particles, watch phase shifts, resonances and bound states appear as a well is deepened, and read the radius of a nucleus off the first diffraction minimum, as electron-scattering experiments do.""",r"""原子、原子核、陽子の内部について知られていることのほとんどは、何かをぶつけて、それがどこへ飛んだかを数えることで分かりました。曲がり方のパターンは、力と標的の形の指紋です。硬い点はごく一部の粒子をまっすぐはね返し、柔らかい雲は粒子を少しそらすだけで、くっきりした縁をもつ物体は、ピンホールを通った光のように、決まった角度に暗い輪を残します。

散乱理論は、この数え上げを一枚の像に変えます。古典的には、衝突パラメーターから角度への写像です。量子力学では、角運動量ごとに位相のずれがあり、ポテンシャルが弱ければ、散乱された波は標的のフーリエ変換そのものになります。

ここでの実験では、アルファ粒子のビームでラザフォードの原子核の発見を再現し、井戸を深くしていくと位相のずれ、共鳴、束縛状態が現れる様子を見て、電子散乱の実験と同じように、最初の回折の極小から原子核の半径を読み取ります。""",'physics','Classical mechanics (orbits, angular momentum), quantum mechanics (the Schrödinger equation, plane waves), Fourier transforms','古典力学（軌道、角運動量）、量子力学（シュレーディンガー方程式、平面波）、フーリエ変換','D. Tong · Lectures on Applications of Quantum Mechanics, University of Cambridge, Chapter 6: Scattering Theory','https://www.damtp.cam.ac.uk/user/tong/aqm.html',[
L('rutherford-orbits','1. Rutherford scattering: the nucleus from a beam','1. ラザフォード散乱：ビームが明かした原子核',
 r"""An alpha particle passing a nucleus is repelled by the Coulomb force and follows a hyperbola. Everything about the orbit is fixed by two lengths: the impact parameter \(b\), how far off-center it was aimed, and \(d=Z_1Z_2e^2/4\pi\varepsilon_0E\), the distance at which a head-on particle would stop. The deflection is \(\theta=2\arctan(d/2b)\).

Try: Lower the impact parameter toward zero and watch the alpha particle turn back, then change the energy and the target.

A real beam cannot be aimed, so its particles arrive spread evenly over the area round the axis; those passing through a thin ring of area \(2\pi b\,db\) all leave in the cone between \(\theta\) and \(\theta+d\theta\). Dividing the ring’s area by the cone’s solid angle gives the differential cross-section, and with it Rutherford’s \(1/\sin^4(\theta/2)\) law.

Geiger and Marsden found that a few alpha particles in many thousands bounced back off a thin metal foil: only a tiny, heavy, charged center can do that.""",
 r"""原子核のそばを通るアルファ粒子は、クーロン力で反発され、双曲線を描きます。軌道は 2 つの長さだけで決まります。一つは、中心からどれだけずらして狙ったかを表す衝突パラメーター \(b\)、もう一つは、正面から来た粒子が止まる距離 \(d=Z_1Z_2e^2/4\pi\varepsilon_0E\) です。曲がる角は \(\theta=2\arctan(d/2b)\) です。

試す：衝突パラメーターを 0 に近づけて、アルファ粒子がはね返るのを見てください。次に、エネルギーと標的を変えてください。

実際のビームは狙いを定められないので、粒子は軸のまわりの面積に一様に広がってやって来ます。面積 \(2\pi b\,db\) の細い輪を通る粒子は、すべて \(\theta\) と \(\theta+d\theta\) の間の円錐から出ていきます。輪の面積を円錐の立体角で割ると微分断面積が得られ、そこからラザフォードの \(1/\sin^4(\theta/2)\) 則が出てきます。

ガイガーとマースデンは、薄い金属箔に当てたアルファ粒子の数千個に数個がはね返ることを見つけました。そんなことができるのは、小さく重い、電荷をもつ中心だけです。""",
 [('Aim and angle','狙いと角度',r"b=\frac d2\cot\frac\theta2"),
  ('Head-on distance','正面衝突の距離',r"d=\frac{Z_1Z_2e^2}{4\pi\varepsilon_0E}"),
  ('Rutherford’s law','ラザフォードの法則',r"\begin{aligned}\frac{d\sigma}{d\Omega}&=\frac{b}{\sin\theta}\left|\frac{db}{d\theta}\right|\\&=\left(\frac d4\right)^2\frac{1}{\sin^4(\theta/2)}\end{aligned}"),
  ('Closest approach','最接近距離',r"r_{\min}=\frac d2+\sqrt{\frac{d^2}{4}+b^2}")],
 r'For 7.7 MeV alpha particles on gold, \(d=1.440\times2\times79/7.7=29.55\) fm. A particle aimed \(b=15\) fm off-center turns through \(\theta=2\arctan(29.55/30)=89.1^\circ\) and comes no closer than \(35.8\) fm, five times the nuclear radius. At \(90^\circ\) the cross-section is \((7.39)^2/0.25=218\ \mathrm{fm^2/sr}=2.18\) b/sr. Everything beyond \(90^\circ\) comes from \(b<14.77\) fm, an area of \(6.86\times10^{-28}\ \mathrm{m^2}\) per nucleus, so a foil 0.4 μm thick (\(5.90\times10^{28}\) atoms per m\(^3\)) turns back one particle in about 62,000.',
 r'7.7 MeV のアルファ粒子を金に当てると、\(d=1.440\times2\times79/7.7=29.55\) fm です。中心から \(b=15\) fm ずらした粒子は \(\theta=2\arctan(29.55/30)=89.1^\circ\) 曲がり、原子核の半径の 5 倍の \(35.8\) fm より近づきません。\(90^\circ\) での断面積は \((7.39)^2/0.25=218\ \mathrm{fm^2/sr}=2.18\) b/sr です。\(90^\circ\) を超えるものはすべて \(b<14.77\) fm、つまり原子核 1 個あたり \(6.86\times10^{-28}\ \mathrm{m^2}\) の面積から来るので、厚さ 0.4 μm の箔（1 m\(^3\) あたり \(5.90\times10^{28}\) 個の原子）は、およそ 62,000 個に 1 個の粒子をはね返します。',
 r'The nucleus is treated as a fixed point charge: the recoil of a gold nucleus changes the angles by about 2 %, and the electrons screen the charge only far outside the frame. Each particle is scattered once; in a real foil small multiple deflections blur the forward angles. When \(r_{\min}\) reaches the nuclear surface, here taken as \(1.2A^{1/3}\) fm plus the alpha particle’s own radius, the strong force acts and the formula fails.',
 r'原子核は固定した点電荷として扱っています。金の原子核の反跳は角度を約 2 % 変え、電子による電荷の遮蔽は枠のはるか外でしか効きません。各粒子は 1 回だけ散乱されるとしていますが、実際の箔では小さな多重散乱が前方の角度をぼかします。\(r_{\min}\) が原子核の表面（ここでは \(1.2A^{1/3}\) fm にアルファ粒子自身の半径を足したもの）に届くと、強い力がはたらき、この式は成り立たなくなります。',
 'Why does the cross-section grow without limit at small angles?','小さい角度で断面積が際限なく大きくなるのはなぜですか？',
 r'The Coulomb force has infinite range, so a particle passing at any distance, however large, is deflected a little. All the area far from the axis maps into a narrow cone of small angles, and the total cross-section is infinite. In a real atom the electrons screen the nucleus beyond about an atomic radius, which cuts it off.',
 r'クーロン力の到達距離は無限なので、どんなに遠くを通る粒子も少しは曲げられます。軸から遠いすべての面積が、小さい角度の細い円錐に写されるので、全断面積は無限大になります。実際の原子では、原子の半径ほどより外側で電子が原子核を遮蔽するので、断面積は有限になります。',
 [c('tgt','Target nucleus','標的の原子核',0,3,1,0,[['Gold','金'],['Silver','銀'],['Copper','銅'],['Aluminium','アルミニウム']]),p('E',r'Alpha energy \(E\) (MeV)',r'アルファ粒子のエネルギー \(E\)（MeV）',4,40,0.1,7.7),p('b',r'Impact parameter \(b\) (fm)',r'衝突パラメーター \(b\)（fm）',0,60,0.5,15)]),
L('partial-waves','2. Partial waves: phase shifts, resonances and bound states','2. 部分波：位相のずれ、共鳴、束縛状態',
 r"""In quantum mechanics a plane wave meeting a spherical target splits into partial waves of definite angular momentum \(l\), and the target can do only one thing to each: shift its phase by \(\delta_l\) far away. All of scattering is then in a list of numbers. The cross-section is \(\frac{4\pi}{k^2}\sum(2l+1)\sin^2\delta_l\), so each partial wave can scatter at most \(4\pi(2l+1)/k^2\).

Try: Raise the well strength slowly at low energy and watch the phase shift, then choose the p wave and look for a sharp resonance.

At low energy the centrifugal barrier keeps every wave but \(l=0\) out of a short-range potential, and \(\sigma\to4\pi a_s^2\) with \(a_s\) the scattering length. A hard sphere scatters \(4\pi a^2\), four times its shadow.

Deepen an attractive square well and watch three things happen together: a bound state appears, the scattering length passes through infinity, and the low-energy phase shift jumps by \(\pi\), as Levinson’s theorem requires. Just short of binding a p state, the barrier holds the wave inside for a while and a sharp Breit–Wigner resonance appears.""",
 r"""量子力学では、球形の標的に当たる平面波は、角運動量 \(l\) の決まった部分波に分かれ、標的がそれぞれにできることは一つだけ、遠くで位相を \(\delta_l\) ずらすことです。すると散乱のすべては数の並びに収まります。断面積は \(\frac{4\pi}{k^2}\sum(2l+1)\sin^2\delta_l\) なので、各部分波が散乱できるのは最大 \(4\pi(2l+1)/k^2\) です。

試す：低いエネルギーで井戸をゆっくり強くして、位相のずれを見てください。次に p 波を選んで、鋭い共鳴を探してください。

低いエネルギーでは、遠心力の障壁が \(l=0\) 以外の波を短距離のポテンシャルから締め出し、散乱長 \(a_s\) を使って \(\sigma\to4\pi a_s^2\) となります。剛体球は影の 4 倍の \(4\pi a^2\) を散乱します。

引力の井戸型ポテンシャルを深くすると、3 つのことが同時に起こります。束縛状態が現れ、散乱長が無限大を通り過ぎ、低エネルギーの位相のずれがレビンソンの定理どおり \(\pi\) だけ跳びます。p 状態が束縛されるわずか手前では、障壁が波をしばらく内側に閉じ込め、鋭いブライト・ウィグナー共鳴が現れます。""",
 [('Total cross-section','全断面積',r"\begin{aligned}\sigma&=\frac{4\pi}{k^2}\sum_{l}(2l+1)\sin^2\delta_l\\&=\frac{4\pi}{k}\,\mathrm{Im}\,f(0)\end{aligned}"),
  ('s wave in a square well','井戸型の s 波',r"\begin{aligned}\tan(ka+\delta_0)&=\frac kK\tan Ka\\K&=\sqrt{k^2+K_0^2}\end{aligned}"),
  ('Scattering length','散乱長',r"a_s=a\Bigl(1-\frac{\tan K_0a}{K_0a}\Bigr)"),
  ('Levinson’s theorem','レビンソンの定理',r"\delta_l(0)-\delta_l(\infty)=n_l\pi")],
 r'A well with \(K_0a=1\) holds no bound state; at \(ka=0.1\), \(K=1.005\), and \(\tan(0.1+\delta_0)=(0.1/1.005)\tan1.005\) gives \(\delta_0=0.0554\), so \(\sigma=4\pi\sin^2\delta_0/k^2=1.227\,\pi a^2\), close to \(4\pi a_s^2=1.243\,\pi a^2\) with \(a_s=-0.557a\). At \(K_0a=3\) the well binds one s state, so \(\delta_0\to\pi\) at low energy, and the p wave resonates: \(\delta_1\) passes \(\pi/2\) at \(ka=0.593\), where it alone scatters its ceiling \(12\pi/k^2=34.2\,\pi a^2\).',
 r'\(K_0a=1\) の井戸には束縛状態がありません。\(ka=0.1\) では \(K=1.005\) で、\(\tan(0.1+\delta_0)=(0.1/1.005)\tan1.005\) から \(\delta_0=0.0554\) となり、\(\sigma=4\pi\sin^2\delta_0/k^2=1.227\,\pi a^2\) です。これは \(a_s=-0.557a\) による \(4\pi a_s^2=1.243\,\pi a^2\) に近い値です。\(K_0a=3\) では井戸は s 状態を 1 つ束縛するので、低エネルギーで \(\delta_0\to\pi\) となり、p 波が共鳴します。\(\delta_1\) は \(ka=0.593\) で \(\pi/2\) を通り、そこで p 波だけで上限 \(12\pi/k^2=34.2\,\pi a^2\) を散乱します。',
 r'Units are \(\hbar^2/2m=1\) and \(a=1\), so the energy is \(k^2\) and the well depth is \(K_0^2\). The potential is a sharp-edged square well or an impenetrable sphere; real nuclear and atomic potentials are smooth, which changes the numbers but not Levinson’s theorem or the unitarity ceiling. The approach of the hard sphere to \(2\pi a^2\) is slow, like \((ka)^{-2/3}\), and is still well above it at \(ka=5\).',
 r'単位は \(\hbar^2/2m=1\)、\(a=1\) なので、エネルギーは \(k^2\)、井戸の深さは \(K_0^2\) です。ポテンシャルは縁のくっきりした井戸型か、入り込めない球です。実際の原子核や原子のポテンシャルは滑らかで、数値は変わりますが、レビンソンの定理やユニタリティーの上限は変わりません。剛体球の \(2\pi a^2\) への近づき方は \((ka)^{-2/3}\) のようにゆっくりで、\(ka=5\) でもまだかなり上にあります。',
 'Why does a hard sphere scatter more than its geometric shadow?','剛体球が幾何学的な影より多く散乱するのはなぜですか？',
 r'A wave much longer than the sphere cannot pass by undisturbed on either side, so the whole incoming wave is affected and \(\sigma=4\pi a^2\). Even at short wavelength the answer is \(2\pi a^2\): the shadow behind the sphere is made by a scattered wave that cancels the incoming one there, and that wave carries away as much as the reflected part.',
 r'球よりずっと長い波は、どちら側も乱されずに通り過ぎることができないので、入射波全体が影響を受け、\(\sigma=4\pi a^2\) となります。短い波長でも答えは \(2\pi a^2\) です。球の後ろの影は、そこで入射波を打ち消す散乱波によってつくられ、その波は反射された分と同じだけを運び去るからです。',
 [c('mode','Target','標的',0,1,1,0,[['Square well','井戸型ポテンシャル'],['Hard sphere','剛体球']]),p('g',r'Well strength \(K_0a\)',r'井戸の強さ \(K_0a\)',0,7,0.01,3),p('k',r'Energy \(ka\)',r'エネルギー \(ka\)',0.02,5,0.01,0.59),c('l',r'Partial wave shown','表示する部分波',0,2,1,1,[['s','s'],['p','p'],['d','d']])]),
L('born-form-factor','3. The Born approximation: a Fourier transform of the target','3. ボルン近似：標的のフーリエ変換',
 r"""When the potential is weak, the wave is scattered only once and the amplitude for a momentum transfer \(\hbar\mathbf q\) is the Fourier transform of the potential at \(\mathbf q\). The Yukawa potential \(e^{-\mu r}/r\) gives \(1/(q^2+\mu^2)\), and letting \(\mu\to0\) recovers Rutherford’s formula exactly, in quantum mechanics as in classical.

Try: Change the radius of the charge and watch the first dip move, then swap the sharp-edged sphere for a smoother distribution.

For a spread-out charge the point-charge cross-section is multiplied by \(|F(q)|^2\), the squared Fourier transform of the charge density. A sharp-edged sphere has zeros in \(F\), the first at \(qR=4.493\), just as a circular aperture makes dark rings.

This is how Hofstadter’s electron-scattering experiments in the 1950s measured the size and the surface of nuclei: find the first dip in angle, convert to \(q\), divide.""",
 r"""ポテンシャルが弱いとき、波は 1 回だけ散乱され、運動量移行 \(\hbar\mathbf q\) に対する振幅は、ポテンシャルの \(\mathbf q\) でのフーリエ変換になります。湯川ポテンシャル \(e^{-\mu r}/r\) からは \(1/(q^2+\mu^2)\) が得られ、\(\mu\to0\) とすると、古典力学と同じく量子力学でも、ラザフォードの式がそのまま戻ってきます。

試す：電荷の半径を変えて、最初のくぼみが動くのを見てください。次に、縁のくっきりした球を、より滑らかな分布に替えてください。

広がった電荷では、点電荷の断面積に、電荷密度のフーリエ変換の 2 乗 \(|F(q)|^2\) が掛かります。縁のくっきりした球では \(F\) に零点があり、最初のものは \(qR=4.493\) にあります。円形の開口が暗い輪をつくるのと同じです。

1950 年代のホフスタッターの電子散乱実験は、こうして原子核の大きさと表面を測りました。角度で最初のくぼみを見つけ、\(q\) に直し、割り算をするのです。""",
 [('Born amplitude','ボルン振幅',r"f_{\rm B}(\mathbf q)=-\frac{m}{2\pi\hbar^2}\int V(\mathbf r)\,e^{-i\mathbf q\cdot\mathbf r}\,d^3r"),
  ('Momentum transfer','運動量移行',r"q=2k\sin\frac\theta2"),
  ('Yukawa potential','湯川ポテンシャル',r"\begin{aligned}&V=V_0\frac{e^{-\mu r}}{r}\\&\Rightarrow\ f_{\rm B}=-\frac{2mV_0}{\hbar^2(q^2+\mu^2)}\end{aligned}"),
  ('Spread-out charge','広がった電荷',r"\frac{d\sigma}{d\Omega}=\Bigl(\frac{d\sigma}{d\Omega}\Bigr)_{\rm Mott}|F(q)|^2"),
  ('Form factor of a sphere','球の形状因子',r"F_{\rm sphere}=\frac{3(\sin x-x\cos x)}{x^3},\ x=qR")],
 r'A uniform sphere of radius 7.0 fm, about the size of a gold nucleus, has its first zero at \(q_1=4.4934/7.0=0.642\ \mathrm{fm^{-1}}\). Electrons of 450 MeV have \(k=450/197.33=2.280\ \mathrm{fm^{-1}}\), so the first minimum appears at \(\theta_1=2\arcsin(0.642/4.561)=16.2^\circ\). A Fermi distribution with half-density radius 6.38 fm and skin 0.54 fm, closer to real gold, has rms radius 5.33 fm and its first zero at \(0.690\ \mathrm{fm^{-1}}\), so \(17.4^\circ\).',
 r'半径 7.0 fm の一様な球（金の原子核くらいの大きさ）は、最初の零点を \(q_1=4.4934/7.0=0.642\ \mathrm{fm^{-1}}\) にもちます。450 MeV の電子では \(k=450/197.33=2.280\ \mathrm{fm^{-1}}\) なので、最初の極小は \(\theta_1=2\arcsin(0.642/4.561)=16.2^\circ\) に現れます。実際の金に近い、半値半径 6.38 fm、表面のパラメーター 0.54 fm のフェルミ分布では、rms 半径は 5.33 fm、最初の零点は \(0.690\ \mathrm{fm^{-1}}\) で、角度は \(17.4^\circ\) です。',
 r'The Born approximation is first order in the potential. For gold \(Z\alpha=0.58\) is not small, so in real data the Coulomb distortion of the electron waves fills the zeros into shallow dips and shifts them slightly; for light nuclei the zeros are nearly sharp. Recoil, magnetic scattering and the electron mass are neglected, and the cross-section is shown per \(Z^2\).',
 r'ボルン近似はポテンシャルについて 1 次の近似です。金では \(Z\alpha=0.58\) は小さくないので、実際のデータでは電子の波のクーロンによるゆがみが零点を浅いくぼみに埋め、位置をわずかにずらします。軽い原子核では零点はほぼくっきりしています。反跳、磁気的な散乱、電子の質量は無視し、断面積は \(Z^2\) あたりで示しています。',
 'Why does a smaller nucleus need a higher beam energy?','小さい原子核ほど高いビームエネルギーが必要なのはなぜですか？',
 r'The first zero sits at \(q_1\approx4.49/R\), so a smaller \(R\) pushes it to larger \(q\), and the largest momentum transfer a beam can deliver is \(2k=2E/\hbar c\), reached when the electron bounces straight back. To see detail of size \(R\) the electron’s wavelength must be comparable to \(R\).',
 r'最初の零点は \(q_1\approx4.49/R\) にあるので、\(R\) が小さいほど大きな \(q\) へ移ります。ビームが与えられる最大の運動量移行は、電子がまっすぐはね返るときの \(2k=2E/\hbar c\) です。大きさ \(R\) の構造を見るには、電子の波長が \(R\) と同じくらいでなければなりません。',
 [c('shape','Charge distribution','電荷分布',0,2,1,0,[['Uniform sphere','一様な球'],['Fermi','フェルミ分布'],['Gaussian','ガウス分布']]),p('R',r'Radius \(R\) (fm)',r'半径 \(R\)（fm）',1.5,9,0.05,7),p('E',r'Electron energy \(E\) (MeV)',r'電子のエネルギー \(E\)（MeV）',100,1000,10,450)])])
