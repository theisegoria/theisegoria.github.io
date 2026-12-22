# Addition by hand: vibration and resonance (exec'd by build.py).
add_expansion('vibration-resonance','Vibration and resonance: driving, ringing, isolating','振動と共振：駆動、減衰、防振',r"""Anything with mass that is held in place by something springy will vibrate, and nearly everything is. A car body sits on springs; a washing machine’s drum hangs on them; a guitar string, a quartz crystal, a bridge deck and a building are each mass and spring in one.

All of them answer a disturbance in the same way, described by two numbers: the frequency at which the thing prefers to move, and how quickly its motion dies away.

From those two follow the tall, narrow peak of resonance, the ring of a struck bell, and the odd fact that the way to stop a machine shaking the floor is to mount it on something soft. These experiments take the three in turn.""",r"""質量を持ち、弾力のあるもので支えられているものは、何でも振動します。そして、ほとんどすべてのものが、これに当てはまります。車体はばねの上に載り、洗濯機のドラムはばねでつるされています。ギターの弦、水晶、橋桁、建物は、それぞれが質量とばねを兼ねています。

これらはどれも、乱れに対して同じように応答し、その応答は二つの数で表されます。動きやすい周波数と、運動が消えていく速さです。

この二つから、共振の高く狭いピーク、たたいた鐘の響き、そして、機械が床を揺らすのを止めるには柔らかいものの上に載せればよいという意外な事実が導かれます。ここでの実験では、この三つを順に扱います。""",'physics','Newton’s second law, sines and cosines, the exponential function','ニュートンの第二法則、正弦と余弦、指数関数','R. P. Feynman, R. B. Leighton and M. Sands · The Feynman Lectures on Physics, vol. I, ch. 23: Resonance','https://www.feynmanlectures.caltech.edu/I_23.html',[
L('driven-oscillator','1. Pushing in time','1. 調子を合わせて押す',
 r"""Push a child on a swing at random and little happens. Push once per swing, however gently, and the motion grows until friction wastes as much energy per swing as the push supplies. That is resonance.

Try: Sweep the driving frequency from far below the natural frequency to far above it, then lower the damping ratio and sweep again.

For a mass on a spring with some damping, pushed by a force that goes back and forth at a steady rate, the outcome depends on the ratio of that rate to the natural frequency. Far below, the spring simply holds the mass against the force. Far above, the force changes direction before the heavy mass has gone anywhere. In between the spring force and the inertia cancel, and only damping stands against the push.

The height of the peak is the quality factor Q, one over twice the damping ratio, and its width as a fraction of the natural frequency is one over Q. A system that rings long responds strongly but only to a narrow band, which is why a quartz crystal keeps time and a radio selects one station.""",
 r"""ブランコに乗った子どもをでたらめに押しても、ほとんど何も起こりません。どれほど軽くても、1 往復に 1 回ずつ押すと、運動は大きくなっていきます。そして、摩擦が 1 往復で失わせるエネルギーが、押しが与えるエネルギーと等しくなったところで止まります。これが共振です。

試す：駆動の周波数を、固有振動数よりずっと低いところからずっと高いところまで動かしてください。減衰比を小さくして、もう一度試してください。

減衰のあるばねに付いたおもりを、一定の速さで往復する力で押すとき、結果は、その速さと固有振動数の比で決まります。ずっと下では、ばねが力に逆らって、おもりを支えるだけです。ずっと上では、重いおもりが動く前に、力の向きが変わります。その間では、ばねの力と慣性が打ち消し合い、押しに逆らうのは減衰だけになります。

ピークの高さは Q 値で、減衰比の 2 倍の逆数です。固有振動数に対するピークの幅の割合は、Q の逆数です。長く鳴り続ける系は、強く応答しますが、狭い帯域にしか応答しません。水晶が時を刻み、ラジオが一つの局を選べるのは、このためです。""",
 [('Size of the response','応答の大きさ',r"\frac{X}{X_{\rm static}}=\frac{1}{\sqrt{(1-r^{2})^{2}+(2\zeta r)^{2}}}"),
  ('Lag behind the push','押しに対する遅れ',r"\tan\varphi=\frac{2\zeta r}{1-r^{2}}"),
  ('Frequency ratio and Q','周波数の比と Q 値',r"r=\frac{f}{f_n},\quad Q=\frac{1}{2\zeta}")],
 r'With a damping ratio of 0.1, driving at the natural frequency gives a swing \(1/(2\times0.1)=5\) times the slow deflection, a quarter of a cycle behind the force. The true peak is a shade lower in frequency, at 0.990, and a shade higher, 5.03. At half the natural frequency the swing is 1.32 times the slow deflection and lags by only 8°; at twice, it is 0.33 times and nearly opposite.',
 r'減衰比が 0.1 のとき、固有振動数で駆動すると、振れ幅は、ゆっくり押した変位の \(1/(2\times0.1)=5\) 倍になり、力より 4 分の 1 周期遅れます。本当のピークは、周波数がわずかに低い 0.990 にあり、高さはわずかに大きい 5.03 です。固有振動数の半分では、振れ幅は 1.32 倍で、遅れは 8° だけです。2 倍では 0.33 倍で、ほぼ逆向きです。',
 r'This is the steady response, reached after the starting transient has died away, which takes about Q cycles. It assumes a linear spring and damping proportional to speed. Real springs stiffen or soften at large swings, which bends the peak over and can make the response jump.',
 r'これは、始動時の過渡的な運動が消えたあとの、定常の応答です。そこに達するには、およそ Q 回の振動がかかります。線形のばねと、速さに比例する減衰を仮定しています。実際のばねは、大きく振れると硬くなったり柔らかくなったりするので、ピークは曲がり、応答が跳ぶことがあります。',
 r'Soldiers are told to break step when crossing a footbridge. What are they avoiding?',r'兵士は、歩道橋を渡るとき、歩調をそろえないように指示されます。何を避けているのですか。',
 r'Marching in step applies a small push at a steady rate. If that rate is close to a natural frequency of the bridge, a lightly damped structure can build up a swing many times what the same footfalls would cause at random.',
 r'歩調をそろえて行進すると、一定の速さで小さな押しが加わります。その速さが橋の固有振動数に近いと、減衰の小さい構造物では、同じ足取りがでたらめに加わる場合の何倍もの振れに育つことがあります。',
 [p('r','Driving frequency over natural frequency','駆動の周波数と固有振動数の比',0.02,3,0.02,1),p('zeta','Damping ratio','減衰比',0.02,1,0.01,0.1)]),
L('ring-down','2. Ringing down','2. 響きが消えるまで',
 r"""Disturb the same system and leave it alone, and it swings at very nearly its natural frequency while the damper drains its energy. Because the damping force is proportional to speed, each swing loses the same fraction of what is left, so the peaks fall along an exponential curve, not a straight line.

Try: Raise the damping ratio toward 1 and count how many swings are left before the motion dies.

The natural logarithm of the ratio of one peak to the next is the logarithmic decrement, about \(2\pi\) times the damping ratio. It is the easiest way to measure damping: strike the thing and count.

As damping rises the swings become fewer, until at a damping ratio of 1, called critical, there are none. The system then returns to rest once, in the least time possible without overshooting. More damping than that makes the return slower, like a door on a stiff closer.""",
 r"""同じ系に乱れを与えて放っておくと、系は、固有振動数にごく近い周波数で振動し、その間にダンパーがエネルギーを抜き取ります。減衰の力は速さに比例するので、1 回の振動ごとに、残っている量の同じ割合が失われます。そのため、ピークは、直線ではなく、指数関数の曲線に沿って下がります。

試す：減衰比を 1 に近づけて、運動が消えるまでに何回の振動が残るかを数えてください。

あるピークと次のピークの比の自然対数を対数減衰率といい、減衰比のおよそ \(2\pi\) 倍です。これは、減衰を測る最も簡単な方法です。たたいて、数えればよいのです。

減衰が大きくなると、振動の回数は減り、臨界と呼ばれる減衰比 1 で、振動はなくなります。このとき、系は、行き過ぎない範囲で最も短い時間で、一度だけ静止の位置に戻ります。それより減衰が大きいと、硬いクローザーの付いたドアのように、戻りは遅くなります。""",
 [('Dying swing','消えていく振動',r"x(t)=x_0\,e^{-\zeta\omega_n t}\cos\omega_d t"),
  ('Damped frequency','減衰振動の周波数',r"\omega_d=\omega_n\sqrt{1-\zeta^{2}}"),
  ('Logarithmic decrement','対数減衰率',r"\delta=\ln\frac{x_k}{x_{k+1}}=\frac{2\pi\zeta}{\sqrt{1-\zeta^{2}}}")],
 r'With a damping ratio of 0.05 the decrement is \(2\pi\times0.05/\sqrt{1-0.0025}=0.315\), so each peak is \(e^{-0.315}=0.73\) of the one before and the swing halves every \(\ln2/0.315=2.2\) cycles. A 2 Hz system then swings at 1.9975 Hz, barely changed. At a ratio of 0.3, typical of a car, it halves in a third of a cycle; at 0.001, it takes 110.',
 r'減衰比が 0.05 のとき、対数減衰率は \(2\pi\times0.05/\sqrt{1-0.0025}=0.315\) です。各ピークは前のピークの \(e^{-0.315}=0.73\) 倍で、振れ幅は \(\ln2/0.315=2.2\) 回ごとに半分になります。2 Hz の系は 1.9975 Hz で振動し、ほとんど変わりません。自動車に典型的な 0.3 では、3 分の 1 回で半分になり、0.001 では 110 回かかります。',
 r'Damping proportional to speed is the easy case, true of a piston in oil at low speed. Dry friction takes a fixed amount from each swing and stops the motion dead after a finite number; air drag at high speed takes more from large swings than small. Real structures mix all three, and one damping ratio is a summary.',
 r'速さに比例する減衰は、扱いやすい場合で、油の中を低速で動くピストンに当てはまります。乾いた摩擦は、1 回の振動ごとに決まった量を奪い、有限の回数で運動を完全に止めます。高速での空気抵抗は、小さい振れより大きい振れから多くを奪います。実際の構造物ではこの三つが混ざっていて、一つの減衰比は要約にすぎません。',
 r'A wine glass rings for a second or two after being flicked; a plastic cup makes a dull tick. Which has the higher Q, and how does that show when sound of the right pitch is played at each?',r'ワイングラスは、指ではじくと 1、2 秒鳴り続けます。プラスチックのコップは、鈍い音を立てるだけです。Q 値が高いのはどちらですか。また、ちょうど合う高さの音をそれぞれに当てると、どう違いますか。',
 r'The glass, by a large factor. Ringing long and responding strongly at resonance are the same property, so sustained sound at exactly its pitch can build a swing large enough to break it, while the cup, which forgets each push at once, hardly moves.',
 r'グラスのほうが、はるかに高い値です。長く鳴り続けることと、共振で強く応答することは、同じ性質です。そのため、グラスのちょうどその高さの音を当て続けると、割れるほど大きな振れに育つことがあります。一方、押されたことをすぐに忘れるコップは、ほとんど動きません。',
 [p('zeta','Damping ratio','減衰比',0.001,1,0.001,0.05),p('fn','Natural frequency (Hz)','固有振動数（Hz）',0.5,10,0.1,2),p('cyc','Cycles shown','表示する振動の回数',3,30,1,10)]),
L('vibration-isolation','3. Soft mounts','3. 柔らかいマウント',
 r"""A machine with anything out of balance shakes itself once per turn. Bolt it to the floor and the floor shakes with it. Stand it on springs and the force that reaches the floor is the force in the springs, which depends on how far the machine moves.

Try: Raise the speed of the machine through the resonance, and compare soft mounts with stiff ones and light damping with heavy.

Above resonance the machine moves less and less as the shaking gets faster, because there is not time for it to go far. So the rule of isolation is to put the bounce frequency of the machine on its mounts well below its running speed.

The crossover comes at the square root of two times the bounce frequency, where the mounts pass exactly the force they receive, whatever their damping. Damping is a bargain struck at that point: it tames the resonance the machine must pass through while starting and stopping, at the cost of passing more force at speed.""",
 r"""少しでもつり合いの崩れた機械は、1 回転に 1 回、自分自身を揺らします。床にボルトで固定すると、床も一緒に揺れます。ばねの上に置くと、床に届く力は、ばねの中の力になり、これは機械がどれだけ動くかで決まります。

試す：機械の速さを上げて共振を通過させてください。柔らかいマウントと硬いマウント、小さい減衰と大きい減衰も比べてください。

共振より上では、揺れが速くなるほど、機械の動きは小さくなります。遠くまで動く時間がないからです。そのため、防振の規則は、マウントの上で機械が弾む周波数を、運転の速さよりずっと低くすることです。

交差点は、弾む周波数の 2 の平方根倍にあります。そこでは、減衰にかかわらず、マウントは受けた力をそのまま伝えます。減衰は、その点での取引です。始動と停止のときに機械が通過しなければならない共振を抑える代わりに、高速では、より多くの力を伝えます。""",
 [('Share of the force passed on','伝わる力の割合',r"T=\sqrt{\frac{1+(2\zeta r)^{2}}{(1-r^{2})^{2}+(2\zeta r)^{2}}}"),
  ('Crossover','交差点',r"T=1\ \text{at}\ r=\sqrt2"),
  ('Bounce frequency','弾む周波数',r"f_n=\frac{1}{2\pi}\sqrt{\frac{g}{d}}")],
 r'Mounts that sag 5 mm under a machine give a bounce frequency of \(\sqrt{9.81/0.005}/2\pi=7.05\) Hz. At 1200 turns a minute, 20 Hz, the machine runs at 2.84 times that, and with a damping ratio of 0.1 the floor feels 16 per cent of the shaking force. At resonance it would feel 5.1 times the force. To pass only a tenth with undamped mounts, the ratio must be \(\sqrt{11}=3.3\), which needs a sag of 6.8 mm.',
 r'機械の重さで 5 mm 沈むマウントでは、弾む周波数は \(\sqrt{9.81/0.005}/2\pi=7.05\) Hz です。毎分 1200 回転、つまり 20 Hz では、機械はその 2.84 倍の速さで回っていて、減衰比が 0.1 のとき、床は揺らす力の 16 % を感じます。共振のところでは、5.1 倍の力を感じることになります。減衰のないマウントで 10 分の 1 だけを伝えるには、比を \(\sqrt{11}=3.3\) にする必要があり、6.8 mm の沈みが必要です。',
 r'One mass moving in one direction on a rigid floor. A real machine can also rock and twist, each with its own frequency, and a real floor is itself a spring. The sag rule holds for steel springs; rubber is stiffer when vibrated than when loaded slowly, so it bounces faster than its sag suggests.',
 r'硬い床の上で、一つの質量が一つの方向に動く場合です。実際の機械は、揺動やねじれも起こし、それぞれに固有の周波数があります。また、実際の床は、それ自体がばねです。沈みの規則は、鋼のばねで成り立ちます。ゴムは、ゆっくり荷重をかけたときより、振動させたときのほうが硬いので、沈みから予想されるより速く弾みます。',
 r'A washing machine walks across the floor as its spin starts but settles down at full speed. Why?',r'洗濯機は、脱水が始まるときには床の上を動き回りますが、最高速になると落ち着きます。なぜですか。',
 r'As the drum speeds up it passes through the bounce frequency of the tub on its springs, where the swing is largest. At full speed it is far above that frequency, the tub hardly moves, and little force reaches the cabinet.',
 r'ドラムは、速くなる途中で、ばねの上の水槽が弾む周波数を通過し、そこで振れが最も大きくなります。最高速では、その周波数よりはるかに上にあるので、水槽はほとんど動かず、外箱に届く力はわずかです。',
 [p('rpm','Speed of the machine (turns per minute)','機械の速さ（毎分の回転数）',60,3600,20,1200),p('sag','Sag of the mounts under the load (mm)','荷重によるマウントの沈み（mm）',1,50,0.5,5),p('zeta','Damping ratio of the mounts','マウントの減衰比',0.01,0.6,0.01,0.1)])])
