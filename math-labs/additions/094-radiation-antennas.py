# Addition by hand: radiation and antennas (exec'd by build.py). Lab 2 is 3D.
add_expansion('radiation-antennas','Radiation and antennas: how charges broadcast','放射とアンテナ：電荷はどう電波を出すか',r"""A charge sitting still has an electric field, and a charge moving steadily carries its field along with it, but neither sends anything away.

Radiation is what happens when a charge is accelerated: the field far away cannot know at once, the news travels outward at the speed of light, and on the moving boundary between the old field and the new one the field lines are bent sideways. That sideways kink falls off only as one over the distance, so it carries energy all the way to infinity.

An antenna is a way of shaking a great many charges together so that their kinks add up in the directions you choose. These experiments watch the kink form on the exact field of an accelerated charge, shape the pattern of a wire antenna by changing its length, and steer a beam with a row of sources and nothing but timing.""",r"""静止した電荷は電場をもち、一定の速度で動く電荷は場を連れて動きますが、どちらも何も遠くへ送り出しません。

放射は、電荷が加速されたときに起こります。遠くの場はそれをすぐには知ることができず、知らせは光の速さで外へ伝わり、古い場と新しい場の間を動く境界の上で、力線が横向きに折れ曲がります。この横向きの折れ目は距離に反比例してしか弱まらないので、エネルギーを無限の遠くまで運びます。

アンテナは、非常に多くの電荷を一緒に揺らし、選んだ方向で折れ目が足し合わさるようにする仕組みです。ここでの実験では、加速された電荷の厳密な場の上で折れ目ができる様子を見て、線状アンテナの長さを変えてパターンを形づくり、一列の波源とタイミングだけでビームの向きを変えます。""",'physics','Electric and magnetic fields, waves and interference, complex exponentials','電場と磁場、波と干渉、複素指数関数','R. P. Feynman, R. B. Leighton and M. Sands · The Feynman Lectures on Physics, Volume I, Chapter 28: Electromagnetic Radiation','https://www.feynmanlectures.caltech.edu/I_28.html',[
L('accelerated-charge','1. An accelerated charge: the kink that travels','1. 加速された電荷：伝わっていく折れ目',
 r"""The field of a point charge at any place and time is fixed by what the charge was doing at the earlier, retarded moment from which light would just have arrived. It has two parts. One falls as \(1/R^2\) and is the Coulomb field of a moving charge. The other is proportional to the acceleration, is perpendicular to the line of sight, and falls only as \(1/R\): that is the radiation.

Try: Brake a moving charge, push a resting one, or shake one back and forth, and follow the lines of force as the change spreads outward on a sphere growing at \(c\).

The power sent out is Larmor’s \(q^2a^2/6\pi\varepsilon_0c^3\), multiplied by \(\gamma^6\) when the acceleration is along a fast motion, and it goes mostly sideways, never along the acceleration itself.""",
 r"""点電荷がある場所・ある時刻につくる場は、ちょうど光が届くだけ前の「遅延時刻」に電荷がしていたことで決まります。場には 2 つの部分があります。一つは \(1/R^2\) で弱まる、動く電荷のクーロン場です。もう一つは加速度に比例し、視線に垂直で、\(1/R\) でしか弱まりません。これが放射です。

試す：動く電荷を止める、静止した電荷を押す、電荷を往復させる、のいずれかを選び、変化が速さ \(c\) で広がる球面に乗って外へ伝わるときの力線を追ってください。

送り出されるパワーはラーモアの \(q^2a^2/6\pi\varepsilon_0c^3\) で、加速度が速い運動の方向を向いているときは \(\gamma^6\) 倍になります。パワーは主に横へ向かい、加速度の方向そのものには出ません。""",
 [('Field of a moving charge','動く電荷の電場',r"\begin{aligned}\mathbf E={}&\frac{q}{4\pi\varepsilon_0}\biggl[\frac{(\hat{\mathbf n}-\boldsymbol\beta)(1-\beta^2)}{\kappa^3R^2}\\&\quad{}+\frac{\hat{\mathbf n}\times\bigl((\hat{\mathbf n}-\boldsymbol\beta)\times\dot{\boldsymbol\beta}\bigr)}{c\,\kappa^3R}\biggr]_{\rm ret}\\\kappa={}&1-\hat{\mathbf n}\cdot\boldsymbol\beta\end{aligned}"),
  ('Power sent out','放射されるパワー',r"P=\frac{q^2a^2\gamma^6}{6\pi\varepsilon_0c^3}"),
  ('Power by direction','方向ごとのパワー',r"\frac{dP}{d\Omega}\propto\frac{\sin^2\theta}{(1-\beta\cos\theta)^5}")],
 r'With \(\beta=0.6\) braked over \(c\tau=0.3\), the acceleration is \(a=2\) in the figure’s units and the power peaks at the start of the braking, \(\tfrac23\times2^2/(1-0.36)^3=10.2\). Emission at the mid-pulse speed \(0.3c\) is strongest at \(53.7^\circ\) from the direction of motion rather than at \(90^\circ\); at \(0.9c\) the angle would be \(13.4^\circ\). In everyday units an electron slowed at \(10^{18}\ \mathrm{m/s^2}\) radiates \(5.7\times10^{-54}\times10^{36}=5.7\times10^{-18}\) W.',
 r'\(\beta=0.6\) を \(c\tau=0.3\) の間に止めると、加速度は図の単位で \(a=2\) で、パワーは制動の始めに最大の \(\tfrac23\times2^2/(1-0.36)^3=10.2\) となります。パルスの中央の速さ \(0.3c\) で出る放射は、\(90^\circ\) ではなく、進行方向から \(53.7^\circ\) で最も強くなります。\(0.9c\) ならその角は \(13.4^\circ\) です。日常の単位では、\(10^{18}\ \mathrm{m/s^2}\) で減速する電子は \(5.7\times10^{-54}\times10^{36}=5.7\times10^{-18}\) W を放射します。',
 r'The picture is a slice through a field that is symmetric about the line of motion; the sixteen lines leave the charge at equal steps of angle in its own rest frame, so their spacing shows direction, not exact strength. The acceleration is constant during the pulse, which gives the shell sharp edges. Lengths are in arbitrary units with \(c=1\).',
 r'図は、運動の直線のまわりに対称な場の断面です。16 本の力線は、電荷の静止系で等しい角度の刻みで電荷から出ているので、その間隔は向きを示すもので、強さを正確に表すものではありません。パルスの間の加速度は一定で、そのため殻の縁がはっきりしています。長さは \(c=1\) とした任意の単位です。',
 'Why does a charge moving at constant velocity not radiate?','一定の速度で動く電荷が放射しないのはなぜですか？',
 r'In the frame moving with the charge it is at rest and has only a static Coulomb field, which carries no energy away; changing to another inertial frame cannot create an outward flow of energy to infinity. In the formula the \(1/R\) term is proportional to the acceleration, so it vanishes, and what is left falls as \(1/R^2\).',
 r'電荷とともに動く座標系では、電荷は静止していて静的なクーロン場しかもたず、エネルギーを運び去りません。別の慣性系に移っても、無限の遠くへ向かうエネルギーの流れは生まれません。式の上では、\(1/R\) の項は加速度に比例するので消え、残るのは \(1/R^2\) で弱まる部分です。',
 [c('mode','Motion','運動',0,2,1,0,[['Sudden stop','急に止める'],['Push','押す'],['Oscillation','振動']]),p('beta',r'Speed \(\beta=v/c\)',r'速さ \(\beta=v/c\)',0.1,0.9,0.02,0.6),p('tau',r'Duration of the acceleration \(c\tau\)',r'加速の継続時間 \(c\tau\)',0.15,1.2,0.05,0.3)]),
L('dipole-pattern','2. The dipole antenna: length shapes the pattern','2. ダイポールアンテナ：長さがパターンを決める',
 r"""Feed an alternating current into the middle of a straight wire and the current must fall to zero at the open ends, so a standing wave of current forms along it.

Try: Lengthen the wire from a small fraction of a wavelength to beyond one wavelength, and watch the doughnut break into lobes.

Every short piece of the wire radiates like the oscillating charge of the first experiment, with the doughnut pattern \(\sin^2\theta\), and far away the contributions add with phases set by where on the wire they came from. For a short wire that changes nothing.

At half a wavelength the pieces add nearly in step broadside and the wire presents about 73 ohms to its feed line. Beyond one wavelength some of the current flows the wrong way, and the pattern breaks into several lobes.""",
 r"""まっすぐな線の中央に交流を給電すると、電流は開いた端で 0 にならなければならないので、線に沿って電流の定在波ができます。

試す：線の長さを波長よりずっと短いところから 1 波長を超えるところまで伸ばし、ドーナツ形がローブに分かれるのを見てください。

線の短い部分はそれぞれ、最初の実験の振動する電荷と同じドーナツ形 \(\sin^2\theta\) で放射し、遠くでは、線のどこから出たかで決まる位相をもって足し合わさります。短い線では、それで何も変わりません。

半波長では、真横の方向で各部分がほぼそろって足し合わさり、線は給電線に対して約 73 Ω を示します。1 波長を超えると、電流の一部が逆向きに流れ、パターンはいくつものローブに分かれます。""",
 [('Pattern','パターン',r"\begin{aligned}F(\theta)&=\frac{\cos\bigl(\tfrac{kL}{2}\cos\theta\bigr)-\cos\tfrac{kL}{2}}{\sin\theta}\\k&=\frac{2\pi}{\lambda}\end{aligned}"),
  ('Radiation resistance','放射抵抗',r"R_{\rm rad}=60\int_0^\pi F^2\sin\theta\,d\theta\ \ \Omega"),
  ('Directivity','指向性',r"D=\frac{2F^2_{\max}}{\int_0^\pi F^2\sin\theta\,d\theta}")],
 r'At 100 MHz the wavelength is 2.998 m, so a half-wave dipole is 1.499 m long: directivity 1.641 (2.15 dBi), half-power beamwidth \(78.1^\circ\), radiation resistance 73.1 ohms. A dipole a tenth of a wavelength long has almost the same pattern (directivity 1.505) but only \(20\pi^2\times0.1^2=1.97\) ohms. A full-wave dipole reaches 2.41 with a \(47.9^\circ\) beam, and \(1.27\lambda\) gives the most a single wire can do broadside: 3.30, or 5.18 dBi.',
 r'100 MHz では波長は 2.998 m なので、半波長ダイポールの長さは 1.499 m です。指向性は 1.641（2.15 dBi）、半値幅は \(78.1^\circ\)、放射抵抗は 73.1 Ω です。波長の 10 分の 1 の長さのダイポールは、パターンはほとんど同じ（指向性 1.505）ですが、放射抵抗は \(20\pi^2\times0.1^2=1.97\) Ω しかありません。全波長ダイポールは指向性 2.41、ビーム幅 \(47.9^\circ\) に達し、\(1.27\lambda\) で 1 本の線が真横へ出せる最大の 3.30、すなわち 5.18 dBi となります。',
 r'The current is taken to be the ideal sinusoid of a very thin wire. Real antennas are a few percent shorter than half a wavelength at resonance, their feed-point impedance also has a reactive part that is not shown, and near \(L=\lambda\) the true feed-point resistance is large but finite. The pattern is the far field; the rods, boom and cable are a generic amateur-band dipole drawn to scale with the wavelength, with the rod thickness enlarged.',
 r'電流は、ごく細い線の理想的な正弦分布を仮定しています。実際のアンテナは、共振時に半波長より数 % 短く、給電点のインピーダンスにはここに示していないリアクタンス分もあり、\(L=\lambda\) の付近での本当の給電点の抵抗は大きいものの有限です。パターンは遠方界です。棒、ブーム、ケーブルは一般的なアマチュア無線用ダイポールで、波長に対して正しい縮尺で描いていますが、棒の太さは拡大しています。',
 'Why does a dipole radiate nothing along its own axis?','ダイポールが自分の軸の方向に何も放射しないのはなぜですか？',
 r'Every moving charge in the wire accelerates along the wire, and the radiation field of a charge is proportional to the part of its acceleration perpendicular to the line of sight. Looking end-on, that part is zero for every charge at once, so there is nothing to add up.',
 r'線の中で動く電荷はどれも線に沿って加速し、電荷の放射場は、加速度のうち視線に垂直な成分に比例します。軸の方向から見ると、その成分はすべての電荷で同時に 0 なので、足し合わせるものがありません。',
 [p('len',r'Length \(L/\lambda\)',r'長さ \(L/\lambda\)',0.05,2.5,0.01,0.5),p('f','Frequency (MHz)','周波数（MHz）',10,1000,10,100),c('scale','Radius shows','半径の意味',0,1,1,0,[['power','パワー'],['decibels','デシベル']])]),
L('phased-array','3. The phased array: steering with timing','3. フェーズドアレイ：タイミングで向きを変える',
 r"""Put \(N\) equal sources in a row, a distance \(d\) apart, and feed each one a little later than its neighbor. In the direction where that delay exactly makes up for the extra path, all \(N\) wavelets arrive in step and the field is \(N\) times that of one source; elsewhere they drift out of step and largely cancel.

Try: Change the steering angle to swing the beam, add sources to sharpen it, and widen the spacing until a second beam appears.

Changing the phase step swings the beam with no moving parts, which is how radars, 5G base stations and flat satellite terminals point. The price of a sparse array is the grating lobe: once the spacing passes \(\lambda/(1+|\sin\theta_0|)\), a second direction has the wavelets a whole wavelength late and equally in step.""",
 r"""\(N\) 個の等しい波源を間隔 \(d\) で一列に並べ、それぞれを隣より少しだけ遅らせて給電します。その遅れが経路の差をちょうど打ち消す方向では、\(N\) 個の素元波がすべてそろって届き、場は波源 1 個の \(N\) 倍になります。ほかの方向では位相がずれ、大部分が打ち消し合います。

試す：ビームの角度を変えて向きを振り、波源を増やして鋭くし、第 2 のビームが現れるまで間隔を広げてください。

位相差を変えれば、動く部品なしにビームが振れます。レーダー、5G の基地局、平面型の衛星アンテナは、こうして向きを決めています。まばらなアレイの代償はグレーティングローブです。間隔が \(\lambda/(1+|\sin\theta_0|)\) を超えると、素元波がちょうど 1 波長遅れて同じようにそろう、第 2 の方向が現れます。""",
 [('Array factor','アレイファクター',r"\begin{aligned}AF(\theta)&=\frac{\sin(N\psi/2)}{N\sin(\psi/2)}\\\psi&=kd(\sin\theta-\sin\theta_0)\end{aligned}"),
  ('Phase step','位相の刻み',r"\Delta\varphi=-kd\sin\theta_0"),
  ('Width of the beam','ビームの幅',r"\theta_{\rm HP}\approx\frac{0.886\,\lambda}{Nd\cos\theta_0}"),
  ('Grating lobes','グレーティングローブ',r"\sin\theta_g=\sin\theta_0+\frac{m\lambda}{d}")],
 r'Eight sources half a wavelength apart, steered \(20^\circ\) off straight ahead, need a phase step of \(-360^\circ\times0.5\times\sin20^\circ=-61.6^\circ\). The beam is \(13.7^\circ\) wide at half power (\(12.8^\circ\) straight ahead, \(28.9^\circ\) at \(60^\circ\)) and the first sidelobe is 12.8 dB down. The spacing could grow to \(1/(1+\sin20^\circ)=0.745\lambda\) before a grating lobe appears; at \(d=\lambda\) there is one at \(\arcsin(\sin20^\circ-1)=-41.1^\circ\).',
 r'半波長間隔の 8 個の波源を正面から \(20^\circ\) 振るには、位相差 \(-360^\circ\times0.5\times\sin20^\circ=-61.6^\circ\) が必要です。ビームの半値幅は \(13.7^\circ\)（正面では \(12.8^\circ\)、\(60^\circ\) では \(28.9^\circ\)）で、第 1 サイドローブは 12.8 dB 低くなります。間隔は、グレーティングローブが現れる前に \(1/(1+\sin20^\circ)=0.745\lambda\) まで広げられます。\(d=\lambda\) では \(\arcsin(\sin20^\circ-1)=-41.1^\circ\) に一つ現れます。',
 r'The sources are idealized as line sources perpendicular to the page that radiate equally in all directions of the plane, and only the upper half-plane is drawn. The color is rescaled with distance so that the beam stays visible as it spreads; without that the amplitude would fall as \(1/\sqrt r\). Real elements have patterns of their own and couple to their neighbors, which changes the feed currents.',
 r'波源は、紙面に垂直で、面内のすべての方向へ等しく放射する線状の波源として理想化し、上半面だけを描いています。色は、ビームが広がっても見えるように距離に応じて調整しています。そうしなければ、振幅は \(1/\sqrt r\) で小さくなります。実際の素子はそれぞれ固有のパターンをもち、隣の素子と結合して給電電流を変えます。',
 'Why does the beam get wider when it is steered away from straight ahead?','ビームを正面から振ると太くなるのはなぜですか？',
 r'What sets the width is the length of the array as seen from the beam direction, \(Nd\cos\theta_0\). Steered to the side the array is foreshortened, the path differences across it change more slowly with angle, and it takes a larger change of angle to throw the wavelets out of step.',
 r'幅を決めるのは、ビームの方向から見たアレイの長さ \(Nd\cos\theta_0\) です。横へ振るとアレイは短く見え、アレイの端から端までの経路差が角度に対してゆっくり変わるので、素元波の位相をずらすにはより大きな角度の変化が必要になります。',
 [p('n',r'Number of sources \(N\)',r'波源の数 \(N\)',2,16,1,8),p('d',r'Spacing \(d/\lambda\)',r'間隔 \(d/\lambda\)',0.25,1.5,0.05,0.5),p('steer',r'Steering angle \(\theta_0\) (°)',r'ビームの角度 \(\theta_0\)（°）',-70,70,1,20)])])
