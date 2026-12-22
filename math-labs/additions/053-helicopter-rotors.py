# Addition by hand: helicopter rotors (exec'd by build.py). Lab 1 is 3D.
add_expansion('helicopter-rotors','Helicopter rotors: lift, control and a safe way down','ヘリコプターのローター：揚力、操縦、そして安全に降りる方法',r"""A helicopter hangs from a spinning wing. Each blade is an airfoil swept round at about 200 m/s at its tip, and the whole rotor is steered by twisting the blades as they turn. The mechanism that does it is the swashplate: a pair of rings around the mast, one held still and tilted by the pilot, the other spinning with the blades and pushing their pitch horns up and down once per revolution.

In forward flight the rotor faces a deep asymmetry, because the advancing blade meets the airflow at the sum of its own speed and the aircraft’s while the retreating blade meets their difference; hinged blades flap up and down to balance it. And if the engine fails, the rotor can keep turning on the air rising through it and let the aircraft down at a survivable speed.

These experiments drive a swashplate, map the angle of attack over a rotor disc in forward flight, and apply momentum theory from hover to autorotation.""",r"""ヘリコプターは回転する翼にぶら下がっています。各ブレードは翼型で、翼端では約 200 m/s で回り、ローター全体はブレードを回しながらねじることで操縦されます。それを行うしくみがスワッシュプレートです。マストのまわりの一対のリングで、一方は止まっていて操縦士に傾けられ、もう一方はブレードとともに回り、1 回転に 1 度ずつブレードのピッチホーンを上下させます。

前進飛行では、ローターは大きな非対称に直面します。前進側のブレードは自分の速さと機体の速さの和で気流に当たり、後退側のブレードはその差で当たるからです。ヒンジのあるブレードは上下にフラップしてこれを釣り合わせます。そしてエンジンが止まっても、ローターは下から吹き上がる空気で回り続け、機体を生き延びられる速さで降ろせます。

ここでの実験では、スワッシュプレートを動かし、前進飛行中のローター円盤の迎角の分布を描き、ホバーからオートローテーションまで運動量理論を当てはめます。""",'engineering','Airfoils and lift, momentum conservation, forced oscillators','翼型と揚力、運動量保存、強制振動','J. Gordon Leishman · Principles of Helicopter Aerodynamics, 2nd edition, Cambridge University Press (2006)','https://search.worldcat.org/oclc/61463625',[
L('swashplate','1. The swashplate: steering by twisting the blades','1. スワッシュプレート：ブレードをねじって操縦する',
 r"""Each blade sits in a grip that can turn about the blade’s own axis, and a short pitch horn sticks out from the grip. A pitch link joins the horn to the rotating ring of the swashplate. Raise the whole plate and every horn rises together: collective pitch \(\theta_0\), more thrust.

Try: Raise the plate, then tilt it, and watch the pitch of each blade.

Tilt the plate and each horn rises on one side of the revolution and falls on the other, so the pitch varies once per turn as \(\theta_{1c}\cos\psi+\theta_{1s}\sin\psi\). Because the rotor responds to a once-per-revolution push like a resonant oscillator, about a quarter turn later, the rotor disc tilts in the direction set by the stick and the thrust tilts with it.""",
 r"""各ブレードは、ブレード自身の軸のまわりに回れるグリップに取り付けられ、グリップからは短いピッチホーンが突き出ています。ピッチリンクがホーンをスワッシュプレートの回転するリングにつなぎます。プレート全体を持ち上げるとすべてのホーンがいっせいに上がります。これがコレクティブピッチ \(\theta_0\) で、推力が増えます。

試す：プレートを持ち上げ、それから傾けて、各ブレードのピッチを見てください。

プレートを傾けると、各ホーンは 1 回転のうち一方の側で上がり、反対側で下がるので、ピッチは 1 回転に 1 度 \(\theta_{1c}\cos\psi+\theta_{1s}\sin\psi\) のように変わります。ローターは 1 回転に 1 度の押しに共振する振動子のように約 4 分の 1 回転遅れて応答するので、ローター円盤はスティックで決めた向きに傾き、推力もいっしょに傾きます。""",
 [('Blade pitch','ブレードのピッチ',r"\theta(\psi)=\theta_0+\theta_{1c}\cos\psi+\theta_{1s}\sin\psi"),
  ('Height of the plate','プレートの高さ',r"\begin{aligned}z_{\rm plate}(\phi)={}&z_c+r_h\bigl[\theta_{1c}\cos(\phi-\delta)\\&\quad{}+\theta_{1s}\sin(\phi-\delta)\bigr]\end{aligned}"),
  ('Lead angle of the horn','ホーンの先行角',r"\delta=\arctan\frac{r_h}{r_g}")],
 r'With \(\theta_0=6^\circ\) and forward cyclic \(\theta_{1s}=-4^\circ\), the advancing blade at \(\psi=90^\circ\) has \(6-4=2^\circ\) of pitch and the retreating blade at \(\psi=270^\circ\) has \(6+4=10^\circ\). With a pitch horn of \(r_h=0.27\) and a link circle of radius \(\sqrt{0.42^2+0.27^2}=0.50\), a pitch change of \(4^\circ\) needs the link to move \(0.27\times4^\circ\times\pi/180=0.019\), and the plate tilts by \(\arctan(0.019/0.50)=2.2^\circ\).',
 r'\(\theta_0=6^\circ\)、前方へのサイクリック \(\theta_{1s}=-4^\circ\) のとき、\(\psi=90^\circ\) の前進側ブレードのピッチは \(6-4=2^\circ\)、\(\psi=270^\circ\) の後退側ブレードは \(6+4=10^\circ\) です。ピッチホーンが \(r_h=0.27\)、リンクの円の半径が \(\sqrt{0.42^2+0.27^2}=0.50\) なら、\(4^\circ\) のピッチ変化にはリンクを \(0.27\times4^\circ\times\pi/180=0.019\) 動かす必要があり、プレートは \(\arctan(0.019/0.50)=2.2^\circ\) 傾きます。',
 r'The linkage is drawn with the small-angle relation between horn travel and pitch, and with the pitch links at a fixed lead angle \(\delta\); real heads add a phase offset so that the stick and the disc tilt agree, and some have more or fewer blades. The blades are shortened and the head is drawn generically, not as any particular aircraft.',
 r'リンク機構は、ホーンの移動とピッチの小角度の関係と、一定の先行角 \(\delta\) をもつピッチリンクで描いています。実際のヘッドは、スティックと円盤の傾きが一致するように位相のずれを加えていて、ブレードの枚数もさまざまです。ブレードは短く描き、ヘッドは特定の機体ではなく一般的な形にしています。',
 'Why must the pitch change once per revolution, rather than the whole rotor simply tilting on the mast?','ローター全体がマストの上で単に傾くのではなく、ピッチが 1 回転に 1 度変わらなければならないのはなぜですか？',
 r'The rotor is a large spinning mass, and tilting it directly would need enormous gyroscopic moments. Changing each blade’s pitch as it goes round makes the aerodynamic forces themselves tilt the disc, with only small control forces; the swashplate converts the pilot’s steady tilt into that once-per-revolution change.',
 r'ローターは大きな回転する質量で、直接傾けるには巨大なジャイロモーメントが必要です。各ブレードのピッチを回りながら変えれば、空気力そのものが円盤を傾け、小さな操縦力しか要りません。スワッシュプレートは操縦士の一定の傾きを、その 1 回転に 1 度の変化に変換します。',
 [p('th0',r'Collective \(\theta_0\) (°)',r'コレクティブ \(\theta_0\)（°）',0,14,0.5,6),p('th1c',r'Lateral cyclic \(\theta_{1c}\) (°)',r'横のサイクリック \(\theta_{1c}\)（°）',-8,8,0.5,0),p('th1s',r'Longitudinal cyclic \(\theta_{1s}\) (°)',r'縦のサイクリック \(\theta_{1s}\)（°）',-8,8,0.5,-4)]),
L('blade-flapping','2. Forward flight: asymmetry, flapping and reverse flow','2. 前進飛行：非対称、フラッピング、逆流',
 r"""At advance ratio \(\mu=V/\Omega R\) a blade section at radius \(r\) meets air at \(U_T=\Omega R(r+\mu\sin\psi)\): faster on the advancing side, slower on the retreating side, and backwards inside a circle of diameter \(\mu R\) on the retreating side. A blade hinged at the root is free to flap.

Try: Raise the advance ratio μ and watch the angle of attack change across the disc.

Lift, inertia and centrifugal stiffening make it a resonant oscillator at exactly once per revolution, \(\beta^{\prime\prime}+\beta=M_{\rm aero}\), damped by the change of angle of attack that flapping itself causes. The solution here is found by integrating that equation until it repeats. The advancing blade rises, the retreating blade falls, and the angle of attack evens out across the disc, until at high speed the retreating blade runs out of angle and stalls.""",
 r"""前進比 \(\mu=V/\Omega R\) では、半径 \(r\) のブレード断面は \(U_T=\Omega R(r+\mu\sin\psi)\) の気流に当たります。前進側では速く、後退側では遅く、後退側の直径 \(\mu R\) の円の内側では逆向きになります。根もとにヒンジのあるブレードは自由にフラップできます。

試す：前進比 μ を上げて、円盤全体で迎角がどう変わるかを見てください。

揚力、慣性、遠心力による剛性によって、ブレードはちょうど 1 回転に 1 度で共振する振動子 \(\beta^{\prime\prime}+\beta=M_{\rm aero}\) になり、フラップそのものが起こす迎角の変化で減衰します。ここでの解は、この方程式を繰り返しになるまで積分して求めています。前進側のブレードは上がり、後退側のブレードは下がり、迎角は円盤全体でならされます。ところが高速になると、後退側のブレードの迎角が限界に達して失速します。""",
 [('Flapping equation','フラッピングの方程式',r"\beta''+\beta=\frac{\gamma}{2}\int_0^1\bigl(U_T^2\theta-U_PU_T\bigr)r\,dr"),
  ('Air speeds at the blade','ブレードに当たる気流',r"\begin{aligned}U_T&=r+\mu\sin\psi\\U_P&=\lambda+r\beta'+\mu\beta\cos\psi\end{aligned}"),
  ('Coning in hover','ホバーでのコーニング角',r"\beta_0\big|_{\mu=0}=\gamma\Bigl(\frac{\theta_0}{8}-\frac{\lambda}{6}\Bigr)"),
  ('Angle of attack','迎角',r"\alpha=\theta-\arctan\frac{U_P}{U_T}")],
 r'In hover with Lock number \(\gamma=8\), \(\theta_0=8^\circ\) and inflow \(\lambda=0.05\), the coning angle is \(8\,(0.1396/8-0.05/6)=0.0730\) rad \(=4.2^\circ\). In forward flight at \(\mu=0.25\) with \(8^\circ\) of twist and no cyclic, the computed flapping is \(\beta_0=4.3^\circ\), \(\beta_{1c}=4.0^\circ\) and \(\beta_{1s}=1.4^\circ\): the disc tilts \(4^\circ\) back and the blade is highest at \(\psi\approx205^\circ\), over the nose, a quarter turn after the advancing side. Forward cyclic \(\theta_{1s}=-4^\circ\) cancels almost all of the tilt, leaving \(\beta_{1c}=-0.5^\circ\). The reverse-flow circle reaches a quarter of the way out along the retreating blade.',
 r'ロック数 \(\gamma=8\)、\(\theta_0=8^\circ\)、流入比 \(\lambda=0.05\) のホバーでは、コーニング角は \(8\,(0.1396/8-0.05/6)=0.0730\) rad \(=4.2^\circ\) です。\(\mu=0.25\) の前進飛行で、ねじり \(8^\circ\)、サイクリックなしのとき、計算したフラッピングは \(\beta_0=4.3^\circ\)、\(\beta_{1c}=4.0^\circ\)、\(\beta_{1s}=1.4^\circ\) です。円盤は \(4^\circ\) 後ろへ傾き、ブレードが最も高くなるのは \(\psi\approx205^\circ\)、つまり前進側から 4 分の 1 回転後の機首の上です。前方へのサイクリック \(\theta_{1s}=-4^\circ\) を加えるとこの傾きはほとんど打ち消され、\(\beta_{1c}=-0.5^\circ\) が残ります。逆流域の円は、後退側ブレードの 4 分の 1 まで達します。',
 r'The model assumes a centrally hinged rigid blade, uniform inflow \(\lambda\), a lift slope independent of Mach number and no stall in the forces; the stall boundary at \(12^\circ\) is drawn from the computed angle of attack only. Inflow in forward flight is in fact far from uniform, which shifts the lateral flapping. The disc map shows angles of attack from 0 to \(14^\circ\).',
 r'モデルは、中心にヒンジのある剛体ブレード、一様な流入 \(\lambda\)、マッハ数によらない揚力傾斜、力に失速を含まないことを仮定しています。\(12^\circ\) の失速の境界は、計算した迎角から描いているだけです。前進飛行での流入は実際には一様からほど遠く、それによって横のフラッピングがずれます。円盤の図は 0 から \(14^\circ\) までの迎角を示します。',
 'Why does the maximum flap come a quarter of a revolution after the maximum lift?','フラップの最大が揚力の最大から 4 分の 1 回転遅れるのはなぜですか？',
 r'A centrally hinged blade has a natural flapping frequency of exactly once per revolution, so the once-per-revolution lift drives it at resonance. A resonantly driven, damped oscillator lags its forcing by \(90^\circ\): the blade is still rising while the extra lift acts and reaches its highest point a quarter turn later.',
 r'中心にヒンジのあるブレードの固有のフラップ振動数はちょうど 1 回転に 1 度なので、1 回転に 1 度の揚力はブレードを共振で駆動します。共振で駆動される減衰振動子は、外力より \(90^\circ\) 遅れます。ブレードは余分な揚力がはたらいている間も上がり続け、4 分の 1 回転後に最も高い点に達します。',
 [p('mu',r'Advance ratio \(\mu\)',r'前進比 \(\mu\)',0,0.45,0.01,0.25),p('th0',r'Collective \(\theta_0\) (°)',r'コレクティブ \(\theta_0\)（°）',2,14,0.5,8),p('th1s',r'Longitudinal cyclic \(\theta_{1s}\) (°)',r'縦のサイクリック \(\theta_{1s}\)（°）',-10,2,0.5,0),p('lam',r'Inflow ratio \(\lambda\)',r'流入比 \(\lambda\)',0.01,0.12,0.005,0.05),p('gamma',r'Lock number \(\gamma\)',r'ロック数 \(\gamma\)',3,12,0.5,8)]),
L('rotor-momentum','3. Momentum theory: hover power and autorotation','3. 運動量理論：ホバーの動力とオートローテーション',
 r"""Treat the rotor as a disc that pushes air downward. In hover the air falls through the disc at the induced velocity \(v_h\) and leaves the wake at \(2v_h\), so the thrust is \(T=2\rho Av_h^2\) and the ideal power is \(Tv_h=T^{3/2}/\sqrt{2\rho A}\). Real rotors need about a third more, the figure of merit FM being the ratio of ideal to actual power.

Try: Go from climb into descent and watch the induced velocity rise until the rotor sinks into its own wake.

Climbing lowers the induced velocity; descending raises it until, between \(V_c=0\) and \(V_c=-2v_h\), the rotor sinks into its own wake: the vortex ring state, rough and dangerous, where momentum theory breaks down. Below it, the air rises through the disc and can drive the rotor: at ideal autorotation \(V_c+v_i=0\) and no power is needed at all.""",
 r"""ローターを、空気を下へ押す円盤として扱います。ホバーでは空気は誘導速度 \(v_h\) で円盤を通り抜け、後流を \(2v_h\) で去るので、推力は \(T=2\rho Av_h^2\)、理想の動力は \(Tv_h=T^{3/2}/\sqrt{2\rho A}\) です。実際のローターはその約 3 分の 1 増しを必要とし、理想の動力と実際の動力の比がフィギュア・オブ・メリット FM です。

試す：上昇から降下へ移り、ローターが自分の後流に沈むまで誘導速度が上がる様子を見てください。

上昇すると誘導速度は下がり、降下すると上がって、\(V_c=0\) と \(V_c=-2v_h\) の間でローターは自分の後流の中に沈みます。これがボルテックスリング状態で、荒れて危険であり、運動量理論は成り立ちません。それより下では空気が円盤を下から上へ通り抜けてローターを駆動でき、理想的なオートローテーションでは \(V_c+v_i=0\) となり、動力はまったく要りません。""",
 [('Induced velocity in hover','ホバーの誘導速度',r"v_h=\sqrt{\frac{T}{2\rho A}}"),
  ('Hover power','ホバーの動力',r"P_{\rm hover}=\frac{Tv_h}{\mathrm{FM}}"),
  ('Climb','上昇',r"\begin{aligned}\frac{v_i}{v_h}&=-\frac{x}{2}+\sqrt{\frac{x^2}{4}+1}\\&\quad(x=V_c/v_h\ge0)\end{aligned}"),
  ('Descent','降下',r"\begin{aligned}\frac{v_i}{v_h}\approx{}&\kappa-1.125x-1.372x^2\\&{}-1.718x^3-0.655x^4\\&(-2\le x\le0)\end{aligned}"),
  ('Autorotation','オートローテーション',r"V_c+v_i=0")],
 r'A 2000 kg helicopter with a rotor of radius 5 m at sea level has disc loading \(19\,620/78.5=250\) N/m² and \(v_h=\sqrt{19\,620/(2\times1.225\times78.5)}=10.1\) m/s. Its ideal hover power is \(19\,620\times10.1=198\) kW, and with FM = 0.75 it needs 264 kW. With the empirical fit (\(\kappa=1\)), ideal vertical autorotation occurs at \(V_c=-1.78\,v_h=-17.9\) m/s, about 3500 ft/min; in practice pilots autorotate with forward speed, which cuts the descent rate to about half.',
 r'回転半径 5 m のローターをもつ 2000 kg のヘリコプターは、海面高度で円盤荷重 \(19\,620/78.5=250\) N/m²、\(v_h=\sqrt{19\,620/(2\times1.225\times78.5)}=10.1\) m/s です。理想のホバー動力は \(19\,620\times10.1=198\) kW で、FM = 0.75 なら 264 kW 必要です。経験的な当てはめ（\(\kappa=1\)）では、理想的な垂直オートローテーションは \(V_c=-1.78\,v_h=-17.9\) m/s、約 3500 ft/min で起こります。実際には操縦士は前進速度をもってオートローテーションを行い、それによって降下率はおよそ半分になります。',
 r'Momentum theory assumes a uniform disc, steady flow and no swirl. In the vortex ring state its assumptions fail, and the dashed curve is Leishman’s empirical fit to flight-test data, used here with \(\kappa=1\) so that it meets momentum theory in hover. Air density falls with altitude in the model as \(e^{-h/8500\,\mathrm{m}}\).',
 r'運動量理論は、一様な円盤、定常な流れ、旋回のないことを仮定しています。ボルテックスリング状態ではその仮定が崩れ、破線は飛行試験データへのリーシュマンの経験的な当てはめです。ここではホバーで運動量理論とつながるよう \(\kappa=1\) として使っています。モデルでは空気の密度は高度とともに \(e^{-h/8500\,\mathrm{m}}\) のように下がります。',
 'Why does doubling the rotor radius cut the ideal hover power by half, not by a quarter?','回転半径を 2 倍にすると、理想のホバー動力が 4 分の 1 ではなく半分になるのはなぜですか？',
 r'Ideal power is \(T^{3/2}/\sqrt{2\rho A}\), and the disc area \(A=\pi R^2\) enters under a square root. Doubling \(R\) quadruples \(A\) and halves \(1/\sqrt A\): the rotor moves twice as much air at half the speed, and the power, thrust times induced velocity, halves.',
 r'理想の動力は \(T^{3/2}/\sqrt{2\rho A}\) で、円盤の面積 \(A=\pi R^2\) は平方根の中に入っています。\(R\) を 2 倍にすると \(A\) は 4 倍、\(1/\sqrt A\) は半分になります。ローターは 2 倍の空気を半分の速さで動かし、推力と誘導速度の積である動力は半分になります。',
 [p('mass',r'Mass (kg)',r'質量（kg）',500,12000,50,2000),p('R',r'Rotor radius \(R\) (m)',r'回転半径 \(R\)（m）',2,10,0.1,5),p('vc',r'Climb rate \(V_c\) (m/s)',r'上昇率 \(V_c\)（m/s）',-30,20,0.1,0),p('alt',r'Altitude \(h\) (m)',r'高度 \(h\)（m）',0,4000,100,0),p('fm',r'Figure of merit FM',r'フィギュア・オブ・メリット FM',0.5,0.85,0.01,0.75)])])
