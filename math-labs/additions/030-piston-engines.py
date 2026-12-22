# Addition by hand: piston engines (exec'd by build.py after batch-six.py).
extra_sources['otto-cycle']=('MIT OpenCourseWare · 2.61 Internal Combustion Engines (Spring 2017)','https://ocw.mit.edu/courses/2-61-internal-combustion-engines-spring-2017/')
add_expansion('piston-engines','Piston engines: from crank to cycle','ピストンエンジン：クランクからサイクルまで','A piston engine turns pressure into rotation through a crank and a connecting rod, and almost everything about how it feels comes from that linkage. The rod’s tilt gives the piston a second harmonic at twice crank speed; the gas cycle sets the efficiency through the compression ratio alone; and the pulses of torque from each cylinder, and the shaking forces of each piston, either add up or cancel depending on how the crankshaft is laid out.','ピストンエンジンはクランクとコンロッドを通して圧力を回転に変えます。エンジンの感触のほとんどすべては、このリンク機構から生まれます。コンロッドの傾きはピストンにクランクの二倍の速さの二次成分を与え、気体のサイクルは圧縮比だけで効率を決め、各気筒からのトルクの脈動と各ピストンの揺さぶり力は、クランク軸の配置しだいで足し合わされるか打ち消し合います。','engineering','Kinematics, thermodynamics of ideal gases, and Fourier series','運動学、理想気体の熱力学、フーリエ級数','John B. Heywood · Internal Combustion Engine Fundamentals, 2nd ed. (McGraw-Hill, 2018)','https://search.worldcat.org/oclc/1046070057',[
L('crank-slider','1. The crank–slider and its second harmonic','1. クランク・スライダーとその二次成分',
 r"""The crank turns at a steady rate, but the piston does not move as a pure sine wave, because the connecting rod tilts as it goes round.

Try: Turn the crank, change the rod ratio and the speed, and compare the exact acceleration with its first two harmonics.

With crank radius r and rod length l, the piston’s distance from top dead center has a second harmonic whose size is set by λ = r/l: the piston moves faster in the half of the stroke near the top and turns round more violently there. The acceleration it needs, and so the force on every bearing, grows with the square of engine speed.""",
 r"""クランクは一定の速さで回りますが、ピストンは純粋な正弦波では動きません。回るにつれてコンロッドが傾くからです。

試す：クランクを回し、コンロッド比と回転数を変え、厳密な加速度とその最初の二つの調和成分を比べてください。

クランク半径を r、コンロッドの長さを l とすると、上死点からのピストンの距離には λ = r/l で大きさが決まる二次成分があります。ピストンは上側の半分の行程でより速く動き、そこでより激しく折り返します。それに必要な加速度、したがってすべての軸受にかかる力は、回転数の二乗で大きくなります。""",
 [('Piston position','ピストンの位置',r"\begin{aligned}x(\theta)={}&r(1-\cos\theta)\\&{}+l\Big(1-\sqrt{1-\lambda^2\sin^2\theta}\Big)\end{aligned}"),
  ('Acceleration','加速度',r"\ddot x\approx r\omega^2\big(\cos\theta+\lambda\cos2\theta\big)"),
  ('Rod ratio','コンロッド比',r"\lambda=\frac rl")],
 r'Take a 86 mm stroke (\(r=43\) mm) with \(\lambda=0.3\), a rod of 143 mm, at 6000 rpm, so \(\omega=628\) rad/s and \(r\omega^2=1731g\). At top dead center the piston decelerates at \(r\omega^2(1+\lambda)=2250g\), at bottom dead center only \(r\omega^2(1-\lambda)=1212g\). A 450 g piston and pin therefore pull on the rod with almost 10 kN at the top of every exhaust stroke, 50 times a second. The mean piston speed is 17.2 m/s, but it peaks at 28.2 m/s at 74.5°, well before the crank is at right angles.',
 r'行程 86 mm（\(r=43\) mm）、\(\lambda=0.3\)、コンロッド 143 mm で 6000 rpm とすると、\(\omega=628\) rad/s、\(r\omega^2=1731g\) です。上死点ではピストンは \(r\omega^2(1+\lambda)=2250g\) で減速し、下死点ではわずか \(r\omega^2(1-\lambda)=1212g\) です。そのため 450 g のピストンとピンは、毎秒 50 回、排気行程の頂点ごとにほぼ 10 kN でコンロッドを引っ張ります。平均ピストン速度は 17.2 m/s ですが、最大は 74.5° での 28.2 m/s で、クランクが直角になるずっと前です。',
 r'The piston is drawn on the cylinder axis with no offset, and the crank turns at constant speed; in a real engine the crankshaft speeds up and slows down slightly within each cycle, which the third experiment measures. The two-harmonic formula drops terms of order \(\lambda^3\), under 2% here. The drawing is to scale.',
 r'ピストンはオフセットなしに気筒の軸上に描き、クランクは一定の速さで回します。実際のエンジンではクランク軸は各サイクルの中でわずかに速くなったり遅くなったりし、それは三つ目の実験で測ります。二項の式は \(\lambda^3\) の次数の項を落としており、ここではその差は 2% 未満です。図は縮尺どおりです。',
 'Why is the piston fastest before the crank reaches 90°?','なぜピストンはクランクが 90° に達する前に最も速くなるのですか？',
 r'At 90° the crank pin is moving straight along the cylinder axis, but the rod is tilted and is still swinging, so the piston is already being slowed by the rod’s rotation. Before 90° the rod’s swing adds to the pin’s motion. Differentiating \(x(\theta)\) gives \(\dot x=r\omega\sin\theta\big(1+\lambda\cos\theta/\sqrt{1-\lambda^2\sin^2\theta}\big)\), whose maximum moves to smaller \(\theta\) as \(\lambda\) grows.',
 r'90° ではクランクピンは気筒の軸に沿ってまっすぐ動いていますが、コンロッドは傾いていてまだ振れているので、ピストンはすでにコンロッドの回転で減速させられています。90° より前ではコンロッドの振れがピンの動きに加わります。\(x(\theta)\) を微分すると \(\dot x=r\omega\sin\theta\big(1+\lambda\cos\theta/\sqrt{1-\lambda^2\sin^2\theta}\big)\) となり、その最大は \(\lambda\) が大きくなるほど小さい \(\theta\) へ移ります。',
 [p('lam','Rod ratio λ = r/l','コンロッド比 λ = r/l',0.2,0.45,0.01,0.3),p('rpm','Engine speed (rpm)','回転数（rpm）',1000,9000,100,6000),p('th','Crank angle θ (°)','クランク角 θ（°）',0,360,1,60)]),
L('otto-cycle','2. The Otto and Diesel cycles','2. オットーサイクルとディーゼルサイクル',
 r"""An ideal engine takes a kilogram of air through four processes: adiabatic compression by the compression ratio r, heat added by burning fuel, adiabatic expansion, and heat rejected with the exhaust. In the Otto cycle of a gasoline engine the heat arrives at top dead center, at constant volume; in the Diesel cycle fuel burns while the piston moves away, at roughly constant pressure.

Try: Change the compression ratio and the cycle, and press Play to follow the gas around the loop.

The work per cycle is the area enclosed on the pressure–volume diagram, and the efficiency depends on how far the gas expands after being heated, which is set by r.""",
 r"""理想的なエンジンは 1 キログラムの空気に四つの過程をたどらせます。圧縮比 r による断熱圧縮、燃料の燃焼による加熱、断熱膨張、排気による放熱です。ガソリン機関のオットーサイクルでは熱は上死点で定積で加わり、ディーゼルサイクルではピストンが離れていく間にほぼ定圧で燃料が燃えます。

試す：圧縮比とサイクルを変え、再生を押して輪をめぐる気体を追ってください。

一サイクルあたりの仕事は圧力・体積線図上の囲まれた面積で、効率は加熱された後に気体がどれだけ膨張するかで決まり、それは r で決まります。""",
 [('Otto efficiency','オットーサイクルの効率',r"\eta_{\rm Otto}=1-\frac{1}{r^{\gamma-1}}"),
  ('Diesel efficiency','ディーゼルサイクルの効率',r"\eta_{\rm Diesel}=1-\frac{1}{r^{\gamma-1}}\cdot\frac{r_c^{\gamma}-1}{\gamma(r_c-1)}"),
  ('Adiabatic compression','断熱圧縮',r"\begin{aligned}T_2&=T_1r^{\gamma-1}\\p_2&=p_1r^{\gamma}\end{aligned}")],
 r'With \(\gamma=1.4\) and \(r=10\), the Otto efficiency is \(1-10^{-0.4}=60.2\%\). Compressing air from 300 K and 1 bar heats it to \(300\times10^{0.4}=754\) K at 25.1 bar before any fuel burns. A Diesel at \(r=18\) with cutoff ratio 2 reaches 953 K by compression alone, enough to ignite injected fuel, and has an efficiency of 63.2%, less than the 68.5% an Otto cycle would have at the same compression, but more than a gasoline engine can reach at the \(r=10\) to 13 that knock allows.',
 r'\(\gamma=1.4\)、\(r=10\) のとき、オットーサイクルの効率は \(1-10^{-0.4}=60.2\%\) です。300 K、1 bar の空気を圧縮すると、燃料が燃える前に 25.1 bar で \(300\times10^{0.4}=754\) K まで熱くなります。\(r=18\)、締切比 2 のディーゼルは圧縮だけで 953 K に達し、噴射した燃料に火をつけるのに十分で、効率は 63.2% です。同じ圧縮比でのオットーサイクルの 68.5% より低いのですが、ノッキングが許す \(r=10\)〜13 でガソリン機関が達成できる値よりは高くなります。',
 r'These are air-standard cycles: air as an ideal gas with constant specific heats, instant reversible processes, no heat loss to the walls and no friction, with 1.8 MJ of heat per kilogram of air in the Otto cycle. Real engines reach about half the ideal efficiency, and real cylinder pressures peak well below the ideal constant-volume spike because combustion takes time, as the third experiment models. The gas exchange strokes, intake and exhaust, add no net work here.',
 r'これらは空気標準サイクルです。空気を比熱一定の理想気体とし、過程は瞬間的で可逆、壁への熱損失も摩擦もなく、オットーサイクルでは空気 1 キログラムあたり 1.8 MJ の熱を加えています。実際のエンジンは理想効率のおよそ半分に達し、燃焼に時間がかかるので、実際の気筒内圧力の最大値は理想の定積の尖りよりずっと低くなります。それは三つ目の実験でモデルにしています。吸気と排気のガス交換の行程は、ここでは正味の仕事を加えません。',
 'Why does a higher compression ratio give a higher efficiency?','なぜ圧縮比が高いほど効率が高いのですか？',
 r'Because the heat is added to gas that is already hot and compressed, and then the expansion recovers it over a larger volume ratio. In the Otto cycle the exhaust temperature is the peak temperature divided by \(r^{\gamma-1}\), and the fraction of heat thrown away is \(T_4/T_3\)\(=r^{1-\gamma}\). Squeezing harder before burning means the gas cools further while doing work before it is let go.',
 r'熱はすでに熱く圧縮された気体に加えられ、その後の膨張がより大きな体積比にわたってそれを回収するからです。オットーサイクルでは排気の温度は最高温度を \(r^{\gamma-1}\) で割ったもので、捨てられる熱の割合は \(T_4/T_3=r^{1-\gamma}\) です。燃やす前に強く押し縮めるほど、気体は放たれる前に仕事をしながらより冷えるのです。',
 [p('rc','Compression ratio r','圧縮比 r',4,22,0.1,10),c('cycle','Cycle','サイクル',0,1,1,0,[['Otto','オットー'],['Diesel','ディーゼル']]),p('cut','Diesel cutoff ratio r_c','ディーゼルの締切比 r_c',1.2,4,0.05,2)]),
L('engine-balance','3. Torque, flywheels and balance','3. トルク、フライホイール、バランス',
 r"""Each cylinder delivers torque in a sharp pulse after it fires and takes torque back to compress its charge, and its piston adds an inertia torque that reverses twice a revolution. A flywheel stores the surplus and lends it back, but the more cylinders share the cycle, the smoother the sum.

Try: Choose a layout and an engine speed; the torque comes from a single half-liter cylinder model with gradual combustion, repeated at each cylinder’s firing angle.

Separately, every piston shakes the engine along the cylinder axis with forces at crank speed and twice crank speed; arranging the cranks so that these forces, and the rocking couples they make along the crankshaft, cancel is the art of engine balance.""",
 r"""各気筒は爆発の後に鋭い脈動としてトルクを出し、混合気を圧縮するためにトルクを取り戻します。またピストンは一回転に二回向きを変える慣性トルクを加えます。フライホイールは余剰を蓄えて貸し戻しますが、サイクルを分け合う気筒が多いほど和はなめらかになります。

試す：配置と回転数を選んでください。トルクは、燃焼が徐々に進む 0.5 リットルの単気筒モデルを、各気筒の爆発角で繰り返したものです。

それとは別に、各ピストンはクランクの速さとその二倍の速さの力でエンジンを気筒の軸に沿って揺さぶります。これらの力と、それがクランク軸に沿って作る揺れの偶力が打ち消し合うようにクランクを並べることが、エンジンのバランスの技術です。""",
 [('Torque of one cylinder','一気筒のトルク',r"\begin{aligned}T(\theta)={}&\big(p(\theta)-p_0\big)A_p\frac{dx}{d\theta}\\&{}-m_{\rm rec}\,\ddot x\,\frac{dx}{d\theta}\end{aligned}"),
  ('Energy swing','エネルギーの変動',r"\begin{aligned}\Delta E={}&\max_\theta\int_0^{\theta}(T-\bar T)\,d\vartheta\\&{}-\min_\theta\int_0^{\theta}(T-\bar T)\,d\vartheta\end{aligned}"),
  ('Speed fluctuation','速度変動率',r"C_s=\frac{\Delta E}{I\omega^2}")],
 r'An inline four at 3000 rpm and full load averages 258 N·m in this ideal model, with peaks of 755 N·m just after each firing. The flywheel must absorb and return \(\Delta E=286\) J each cycle, so with \(I=0.12\) kg·m² the crankshaft speed swings by \(286/(0.12\times314^2)=2.4\%\). A single cylinder of the same size averages a quarter of the torque but needs to store 788 J, a speed swing of 6.7%, which is why single-cylinder engines have heavy flywheels.',
 r'3000 rpm、全負荷の直列 4 気筒は、この理想化したモデルでは平均 258 N·m で、各爆発の直後に 755 N·m の最大があります。フライホイールは毎サイクル \(\Delta E=286\) J を吸収して返さねばならないので、\(I=0.12\) kg·m² ではクランク軸の回転は \(286/(0.12\times314^2)=2.4\%\) 振れます。同じ大きさの単気筒は平均で四分の一のトルクしか出しませんが、788 J を蓄える必要があり、回転の振れは 6.7% です。だから単気筒エンジンは重いフライホイールをもつのです。',
 r'The cylinder model has no friction, heat loss or pumping loss, so its torques are higher than a real engine’s at the same size; the combustion follows a Wiebe function starting 10° before top dead center and lasting 50°. Balance is shown for the reciprocating masses only, with the cylinders equally spaced along an inline crankshaft; rotating masses can be canceled with counterweights and are left out. V engines and boxers add another set of possibilities, such as the perfectly balanced flat six.',
 r'気筒のモデルには摩擦も熱損失もポンプ損失もないので、トルクは同じ大きさの実際のエンジンより大きくなります。燃焼は上死点の 10° 前に始まり 50° 続くヴィーベ関数に従います。バランスは往復する質量だけについて示し、気筒は直列のクランク軸に沿って等間隔に並べています。回転する質量は釣り合いおもりで消せるので除いています。V 型や水平対向は、完全に釣り合う水平対向 6 気筒のような別の可能性を加えます。',
 'Why does an inline four shake at twice crank speed, when its pistons are paired up and down?','直列 4 気筒のピストンは上下に対になっているのに、なぜクランクの二倍の速さで揺れるのですか？',
 r'Because the second harmonic of piston motion does not care about the sign of \(\cos\theta\): \(\cos2\theta\) is the same for a piston at the top and one at the bottom. When pistons 1 and 4 are at top dead center, decelerating hard, pistons 2 and 3 are at the bottom, decelerating less hard (\(1+\lambda\) against \(1-\lambda\)), so the four inertia forces add up to \(4\lambda r\omega^2m\) upwards. Half a turn later the situation repeats, so the net force oscillates at twice crank speed.',
 r'ピストンの運動の二次成分は \(\cos\theta\) の符号を気にしないからです。\(\cos2\theta\) は上にあるピストンでも下にあるピストンでも同じです。ピストン 1 と 4 が上死点で強く減速しているとき、ピストン 2 と 3 は下死点にあってそれほど強くは減速していないので（\(1+\lambda\) と \(1-\lambda\)）、四つの慣性力は上向きに \(4\lambda r\omega^2m\) を足し合わせます。半回転後に同じ状況が繰り返されるので、正味の力はクランクの二倍の速さで振動します。',
 [c('lay','Layout','配置',0,4,1,3,[['Single','単気筒'],['Twin','2 気筒'],['Three','3 気筒'],['Four','4 気筒'],['Six','6 気筒']]),p('rpm','Engine speed (rpm)','回転数（rpm）',1000,7000,100,3000)])])
