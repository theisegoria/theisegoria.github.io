# Addition by hand: bicycles (exec'd by build.py). Five labs; labs 1 and 5 are 3D.
add_expansion('bicycles','Bicycles: balance, gears, shifting and brakes','自転車：バランス、変速、ブレーキ',r"""A bicycle is the most efficient vehicle ever built, and almost every part of it is a piece of engineering that can be understood with first-year mechanics. It stays upright by steering itself into a fall, which is why a riderless bicycle given a push will run on by itself, and why that works only between two particular speeds.

Its gears do not make power; they match the narrow range of speeds at which legs work well to the wide range of speeds at which roads are ridden. The derailleur that changes gear is positioned to a fraction of a millimeter, by a cable and a spring or by a small motor. And its brakes are limited less by their own strength than by the height of the rider above the road.

These five experiments take the bicycle apart in that order: balance, gearing and power, shifting by cable and by wire, braking, and the rim and hydraulic disc brakes that do it.""",r"""自転車はこれまでに作られた中で最も効率のよい乗り物で、そのほとんどすべての部分が、大学初年級の力学で理解できる工学です。自転車は、倒れる側へ自分で舵を切ることで立っています。押し出した無人の自転車がひとりでに走り続けるのはそのためで、それが二つの特定の速さの間でだけ成り立つのもそのためです。

変速機はパワーを生みません。脚がうまくはたらく狭い回転数の範囲を、道を走る広い速さの範囲に合わせます。変速するディレイラーは、ケーブルとばね、あるいは小さなモーターによって、1 ミリメートルの何分の 1 かの精度で位置決めされます。そしてブレーキは、それ自身の強さよりも、路面からの乗り手の高さによって制限されます。

ここでの五つの実験では、自転車をこの順に分解します。バランス、変速比とパワー、ケーブルと電動による変速、制動、そしてそれを担うリムブレーキと油圧ディスクブレーキです。""",'engineering','Newton’s laws, torque and moments, energy and power; eigenvalues for the first experiment','ニュートンの法則、トルクとモーメント、エネルギーとパワー。最初の実験では固有値','J. P. Meijaard, J. M. Papadopoulos, A. Ruina and A. L. Schwab · Linearized dynamics equations for the balance and steer of a bicycle: a benchmark and review, Proceedings of the Royal Society A 463 (2007)','https://royalsocietypublishing.org/doi/10.1098/rspa.2007.1857',[
L('bicycle-self-stability','1. Balance: why a moving bicycle stays up','1. バランス：走る自転車が倒れない理由',
 r"""Push a riderless bicycle fast enough and it will not fall: knocked sideways, it wobbles and recovers. The mechanism is that a leaning bicycle steers itself towards the lean, which drives the wheels back under the center of mass. Three things turn the front assembly into a fall.

Try: Change the speed and find the range in which the bicycle balances itself.

The front wheel is a gyroscope, and rolling it over makes it precess about the steering axis. The tire touches the road behind the point where the tilted steering axis meets the ground, a distance called the trail, so the road force twists it. And the mass of the fork and handlebars sits ahead of the steering axis and falls into the turn.

Linearized, the motion obeys two coupled equations for the lean \(\varphi\) and the steer \(\delta\), and has four modes: a fast castering mode that always dies away, a weave that oscillates, and a slow capsize. Below the weave speed the oscillation grows; above the capsize speed the bicycle slowly spirals over; between them it balances itself.""",
 r"""無人の自転車を十分な速さで押し出すと、倒れません。横からたたかれても、ふらついてから立ち直ります。その仕組みは、傾いた自転車が傾いた側へ自分で舵を切り、車輪を重心の下へ戻すことです。前部を倒れる側へ回すものは三つあります。

試す：速さを変えて、自転車が自分でバランスを取る範囲を見つけてください。

前輪はジャイロスコープで、横に倒すとステアリング軸のまわりに歳差運動をします。タイヤが路面に触れる点は、傾いたステアリング軸が地面と交わる点より後ろにあり（この距離をトレールといいます）、路面からの力が前輪をひねります。そしてフォークとハンドルの質量はステアリング軸より前にあり、曲がる側へ倒れ込みます。

線形化すると、運動は傾き \(\varphi\) と舵角 \(\delta\) についての二つの連立方程式に従い、四つのモードをもちます。いつも減衰する速いキャスターモード、振動するウィーブ、ゆっくりしたキャプサイズです。ウィーブ速度より下では振動が成長し、キャプサイズ速度より上では自転車はゆっくりと渦を巻くように倒れ、その間では自分でバランスを取ります。""",
 [('Lean and steer','傾きと舵角',r"\mathbf M\ddot{\mathbf q}+v\,\mathbf C_1\dot{\mathbf q}+\bigl(g\,\mathbf K_0+v^2\mathbf K_2\bigr)\mathbf q=\mathbf 0"),
  ('Unknowns','未知数',r"\mathbf q=\begin{pmatrix}\varphi\\ \delta\end{pmatrix}"),
  ('Modes','モード',r"\det\bigl(\mathbf Ms^2+v\,\mathbf C_1s+g\,\mathbf K_0+v^2\mathbf K_2\bigr)=0"),
  ('Turning rate','旋回の速さ',r"\dot\psi=\frac{(v\,\delta+c\,\dot\delta)\cos\lambda}{w}")],
 r'For the benchmark bicycle (wheelbase 1.02 m, trail 0.08 m, steering axis tilted \(18^\circ\), 94 kg with a rigid rider) the weave speed is 4.29 m/s and the capsize speed 6.02 m/s: it is self-stable between 15.5 and 21.7 km/h. At 5 m/s the four eigenvalues are \(-14.08\), \(-0.775\pm4.465i\) and \(-0.323\) per second, so a knock dies away as a 0.71 Hz weave. With the wheels’ spin removed there is no stable speed at all; with zero trail the stable range shrinks to 2.93 to 3.13 m/s.',
 r'ベンチマークの自転車（ホイールベース 1.02 m、トレール 0.08 m、ステアリング軸の傾き \(18^\circ\)、剛体の乗り手を含めて 94 kg）では、ウィーブ速度は 4.29 m/s、キャプサイズ速度は 6.02 m/s で、15.5 km/h から 21.7 km/h の間で自己安定です。5 m/s では四つの固有値は毎秒 \(-14.08\)、\(-0.775\pm4.465i\)、\(-0.323\) なので、たたかれた後は 0.71 Hz のウィーブとして減衰します。車輪のスピンをなくすと安定な速さはまったくなくなり、トレールをゼロにすると安定な範囲は 2.93 m/s から 3.13 m/s に縮みます。',
 r'The equations are the benchmark linearized model: small angles, knife-edge wheels that roll without slipping, a rider rigidly attached to the frame and hands off the bars. The numbers are those of the benchmark bicycle, with only trail, tilt and wheel spin inertia changed; the bicycle drawn is an ordinary road bicycle with that trail and tilt. A real rider balances at any speed by steering, and neither gyroscopic effect nor trail is strictly necessary: bicycles with neither have been built that are still self-stable.',
 r'方程式はベンチマークの線形化モデルです。角度は小さく、車輪は滑らずに転がる薄い円板で、乗り手はフレームに固定され、ハンドルから手を離しています。数値はベンチマークの自転車のもので、トレール、傾き、車輪のスピンの慣性だけを変えています。描いているのは、そのトレールと傾きをもつ普通のロードバイクです。実際の乗り手は舵を切ることでどんな速さでもバランスを取れます。また、ジャイロ効果もトレールも厳密には必要ではなく、どちらもないのに自己安定な自転車が作られています。',
 'Why does a moving bicycle stay upright while a stationary one falls?','止まっている自転車は倒れるのに、走っている自転車が立っていられるのはなぜですか？',
 r'When a moving bicycle starts to lean, its front wheel steers towards the lean, and because the bicycle is moving this carries the wheels back underneath the center of mass. The correction needs forward speed to work: at rest, steering moves nothing sideways, and too slowly the correction overshoots and the wobble grows.',
 r'走っている自転車が傾き始めると、前輪が傾いた側へ切れ、自転車が進んでいるために車輪が重心の下へ運ばれます。この修正がはたらくには前進する速さが必要です。止まっていると、舵を切っても何も横へ動かず、遅すぎると修正が行き過ぎてふらつきが成長します。',
 [p('v',r'Speed \(v\) (m/s)',r'速さ \(v\)（m/s）',0,10,0.1,5),p('c',r'Trail \(c\) (m)',r'トレール \(c\)（m）',-0.02,0.16,0.005,0.08),p('lam',r'Steering axis tilt \(\lambda\) (°)',r'ステアリング軸の傾き \(\lambda\)（°）',0,35,1,18),p('gyro','Wheel spin inertia (1 = normal, 0 = no gyroscopic effect)','車輪のスピンの慣性（1 が通常、0 でジャイロ効果なし）',0,2,0.05,1)]),
L('bicycle-gearing','2. Gears, cadence and power','2. 変速比、ケイデンス、パワー',
 r"""The chain carries the motion of the chainring to the sprocket tooth for tooth, so one turn of the cranks turns the rear wheel by the ratio of the tooth counts, and the bicycle advances by that ratio times the wheel’s circumference. Changing gear changes how far each pedal stroke carries the bicycle, and so how hard the pedal must be pushed: power is force times speed, and a gear only trades one for the other.

Try: Change gear and compare the force on the pedal with the cadence.

What sets the power needed is the road. Air drag grows with the cube of the speed and dominates on the flat; rolling resistance and the work of climbing grow in proportion to speed and dominate on a hill. A trained rider can hold about 200 W for an hour, best at a cadence of 70 to 100 turns per minute, and the gears exist to keep the legs there.""",
 r"""チェーンはチェーンリングの動きを歯 1 枚ずつスプロケットに伝えるので、クランクが 1 回転すると後輪は歯数の比だけ回転し、自転車はその比に車輪の周長を掛けた距離だけ進みます。変速すると、ペダルの一踏みで自転車が進む距離が変わり、したがってペダルを押す力も変わります。パワーは力と速さの積で、変速機は一方をもう一方と取り替えるだけです。

試す：変速して、ペダルを押す力とケイデンスを比べてください。

必要なパワーを決めるのは道です。空気抵抗は速さの 3 乗で増え、平地では支配的です。転がり抵抗と登坂の仕事は速さに比例して増え、坂では支配的です。鍛えた乗り手は約 200 W を 1 時間保つことができ、最もよいのは毎分 70 から 100 回転のケイデンスです。変速機は、脚をその範囲に保つためにあります。""",
 [('Speed','速さ',r"v=\frac{n}{60}\,\frac{N_f}{N_r}\,C"),
  ('Power needed','必要なパワー',r"\begin{aligned}P={}&\frac{1}{\eta}\Bigl[\tfrac12\rho\,C_dA\,v^3+C_{rr}\,mg\,v\cos\theta\\&\quad{}+mg\,v\sin\theta\Bigr]\end{aligned}"),
  ('Torque at the cranks','クランクのトルク',r"\tau=\frac{P}{2\pi n/60}"),
  ('Radius of a sprocket','スプロケットの半径',r"r=\frac{p}{2\sin(\pi/N)}")],
 r'On the 50-tooth ring and 17-tooth sprocket at 90 rpm the bicycle moves \(1.5\times\tfrac{50}{17}\times2.105=9.29\) m/s, 33.4 km/h, which on the flat takes 198 W: 157 W of air drag and 36 W of rolling resistance at the wheel, divided by a drivetrain efficiency of 0.975. Holding 40 km/h takes 320 W. On a 10% climb in the lowest gear, 34/32 at 70 rpm, the speed is 9.4 km/h and the power 223 W, of which 204 W is the work of climbing.',
 r'歯数 50 のリングと歯数 17 のスプロケットで 90 rpm のとき、自転車は \(1.5\times\tfrac{50}{17}\times2.105=9.29\) m/s、すなわち 33.4 km/h で進みます。平地でこれに必要なパワーは 198 W です。車輪での空気抵抗 157 W と転がり抵抗 36 W を、駆動系の効率 0.975 で割った値です。40 km/h を保つには 320 W が必要です。勾配 10% の登りで最も軽いギア 34/32、70 rpm のとき、速さは 9.4 km/h、パワーは 223 W で、そのうち 204 W が登坂の仕事です。',
 r'The rider is a typical one on the brake hoods: 80 kg with the bicycle, \(C_dA=0.32\ \mathrm{m^2}\), \(C_{rr}=0.005\), still air, constant speed. The cassette is an 11 to 32 with a 50/34 crankset and 700×25 tires. Real chain efficiency varies with load and with how far the chain runs out of line, and the mean pedal force quoted hides a large variation around each turn.',
 r'乗り手は、ブラケットを握った標準的な姿勢を想定しています。自転車と合わせて 80 kg、\(C_dA=0.32\ \mathrm{m^2}\)、\(C_{rr}=0.005\)、無風、一定の速さです。カセットは 11 から 32、クランクは 50/34、タイヤは 700×25 です。実際のチェーンの効率は、負荷やチェーンの斜めがけの度合いで変わります。また、ここで示す平均の踏力は、1 回転の中での大きな変動を隠しています。',
 'Do lower gears make climbing a hill take less energy?','軽いギアにすると、坂を登るのに必要なエネルギーは減りますか？',
 r'No. The work of lifting rider and bicycle up the hill is the same in any gear. A lower gear spreads that work over more pedal turns, so each stroke needs less force and the legs can keep turning at a cadence where they produce power efficiently.',
 r'いいえ。乗り手と自転車を坂の上へ持ち上げる仕事は、どのギアでも同じです。軽いギアは、その仕事をより多くのペダルの回転に分けるので、一踏みあたりの力が小さくなり、脚が効率よくパワーを出せるケイデンスで回し続けられます。',
 [c('ring','Chainring','チェーンリング',0,1,1,1,[['34 teeth','34 歯'],['50 teeth','50 歯']]),p('cog','Rear sprocket (1 = 32 teeth … 11 = 11 teeth)','リアスプロケット（1 が 32 歯 … 11 が 11 歯）',1,11,1,6),p('cad','Cadence (rpm)','ケイデンス（rpm）',40,130,1,90),p('grade','Road grade (%)','勾配（%）',-6,15,0.5,0)]),
L('bicycle-shifting','3. Shifting: indexed cables and electronic derailleurs','3. 変速：インデックス式のケーブルと電動ディレイラー',
 r"""A rear derailleur is a sprung parallelogram that carries the chain sideways from one sprocket to the next. Eleven sprockets sit 3.74 mm apart, and the guide pulley must be centered under the chosen one to within a few tenths of a millimeter or the chain rubs its neighbor.

Try: Turn the barrel adjuster and watch every position shift together.

In a mechanical system that position is set by a length of cable: each click of the shifter’s ratchet pulls or releases 2.7 mm of cable, and the linkage turns it into one sprocket spacing of sideways travel. Everything depends on the cable’s length staying true, so a cable that has bedded in, or drags in its housing, shifts every position; the barrel adjuster, a hollow screw that lengthens the housing, takes the slack out.

An electronic system removes the cable from the problem. The shifter is a switch, and a geared motor in the derailleur drives the parallelogram to a stored position measured by its own sensor.""",
 r"""リアディレイラーは、チェーンをスプロケットから隣のスプロケットへ横に運ぶ、ばねの付いた平行四辺形リンクです。11 枚のスプロケットは 3.74 mm 間隔で並び、ガイドプーリーは、選んだスプロケットの真下に 10 分の数ミリメートルの精度で来なければなりません。そうでないとチェーンが隣のスプロケットにこすれます。

試す：アジャスターを回し、すべての位置がいっしょにずれる様子を見てください。

機械式では、その位置はケーブルの長さで決まります。シフターのラチェットが 1 回クリックするごとにケーブルが 2.7 mm 引かれるかゆるめられ、リンクがそれをスプロケット 1 枚分の横の動きに変えます。すべてはケーブルの長さが正しく保たれることにかかっているので、なじんで伸びたケーブルや、アウターの中でこすれるケーブルは、すべての位置をずらします。アウターを長くする中空のねじであるアジャスターが、そのたるみを取ります。

電動式は、この問題からケーブルを取り除きます。シフターはスイッチで、ディレイラーの中の減速機付きモーターが、自分のセンサーで測った記憶位置まで平行四辺形リンクを動かします。""",
 [('Position of the pulley','プーリーの位置',r"x_k=R\,\bigl[(k-1)\,\ell-s+a\mp f\bigr]"),
  ('Error','誤差',r"e_k=x_k-(k-1)\,p"),
  ('Matched system','合っている条件',r"R\,\ell=p\ \ (\text{matched})"),
  ('Eleven-speed values','11 段の値',r"\begin{aligned}p&=3.74\ \mathrm{mm}\\\ell&=2.7\ \mathrm{mm}\\R&=\frac{p}{\ell}\approx1.39\end{aligned}")],
 r'With 0.5 mm of slack in the cable the pulley sits \(1.385\times0.5=0.69\) mm outboard of every sprocket: the chain ticks against the next smaller sprocket and is slow to climb to a larger one. Lengthening the housing by 0.5 mm with the barrel adjuster removes it. A shifter that pulls 2.5 mm per click moves the pulley 3.46 mm, 0.28 mm short each time, so after ten shifts it is 2.8 mm out, most of a sprocket spacing, and no adjustment can make all eleven gears work.',
 r'ケーブルに 0.5 mm のたるみがあると、プーリーはどのスプロケットに対しても \(1.385\times0.5=0.69\) mm 外側にずれます。チェーンは一つ小さいスプロケットに当たって音を立て、大きいスプロケットへ上がるのが遅くなります。アジャスターでアウターを 0.5 mm 長くすると、ずれはなくなります。1 クリックで 2.5 mm 引くシフターではプーリーは 3.46 mm しか動かず、毎回 0.28 mm 足りないので、10 回変速すると 2.8 mm、スプロケットの間隔の大部分に当たるずれになり、どう調整しても 11 段すべてを使えるようにはなりません。',
 r'The spacing and cable pull are typical of an 11-speed road group; the quiet band of 0.4 mm and the limit of 1.3 mm are indicative, not a manufacturer’s tolerance. The linkage is drawn schematically and its ratio is taken as constant, whereas real derailleurs vary slightly across their range. Friction is modeled as a fixed lag in the cable. Electronic derailleurs are shown as exact; in practice they are set once with a trim adjustment in steps of a fraction of a millimeter.',
 r'間隔とケーブルの引き量は 11 段変速のロード用コンポーネントの典型的な値です。静かな範囲の 0.4 mm と限界の 1.3 mm は目安で、メーカーの公差ではありません。リンクは模式的に描き、その比は一定としていますが、実際のディレイラーでは動く範囲の中でわずかに変わります。摩擦はケーブルの一定の遅れとしてモデル化しています。電動ディレイラーは誤差なしとして示していますが、実際には 1 ミリメートルの何分の 1 かの刻みのトリム調整で一度合わせます。',
 'Why does a new gear cable need adjusting after a few rides?','新しい変速ケーブルは、数回乗った後に調整が必要になるのはなぜですか？',
 r'The cable strands and the housing ends settle under load, which makes the cable effectively longer. The derailleur’s position is set by cable length, so every gear moves outboard by the slack times the linkage ratio. Turning the barrel adjuster lengthens the housing by the same amount and restores the indexing.',
 r'ケーブルの素線とアウターの端が負荷を受けて落ち着き、ケーブルが実質的に長くなります。ディレイラーの位置はケーブルの長さで決まるので、どの段も、たるみにリンクの比を掛けた分だけ外側へ動きます。アジャスターを回すとアウターが同じ量だけ長くなり、インデックスが元に戻ります。',
 [c('mode','System','方式',0,1,1,0,[['cable, indexed','ケーブル（インデックス式）'],['electronic','電動']]),p('gear','Sprocket (1 = smallest)','スプロケット（1 が最小）',1,11,1,6),p('slack','Cable slack (mm)','ケーブルのたるみ（mm）',0,1.5,0.05,0.5),p('adj','Barrel adjuster (mm)','アジャスター（mm）',0,2,0.05,0),p('pull','Shifter pull per click (mm)','シフターの 1 クリックの引き量（mm）',2.4,3,0.02,2.7),p('fric','Cable friction lag (mm)','ケーブルの摩擦による遅れ（mm）',0,0.5,0.05,0.1)]),
L('bicycle-braking','4. Braking: load transfer, skidding and going over the bars','4. 制動：荷重移動、滑り、前転',
 r"""A braking force acts where the tires touch the road, well below the center of mass of rider and bicycle. The pair of forces, braking at the ground and inertia at the center of mass, tips the bicycle forward, taking load off the rear wheel and putting it on the front by \(mah/w\). This decides everything about how to stop.

Try: Squeeze the front brake, then the rear brake, and compare the stops.

The rear brake can only use the grip of a wheel that is being unloaded as it works, so it gives a weak stop however hard it is squeezed. The front brake gains load as it works and can use almost all the grip available, up to the point where the rear wheel carries nothing and the bicycle begins to rotate over the front wheel. On dry asphalt that point comes before the tire slides.""",
 r"""制動力は、タイヤが路面に触れるところ、つまり乗り手と自転車の重心よりずっと下にはたらきます。路面での制動力と重心での慣性力の対は、自転車を前へ倒そうとし、荷重を \(mah/w\) だけ後輪から前輪へ移します。どう止まるかはすべてこれで決まります。

試す：前ブレーキ、次に後ブレーキを握り、止まり方を比べてください。

後ブレーキが使えるのは、効くほど荷重が抜けていく車輪のグリップだけなので、どれほど強く握っても弱い制動にしかなりません。前ブレーキは効くほど荷重が増え、使えるグリップのほぼすべてを使えます。その限界は、後輪の荷重がゼロになって自転車が前輪を軸に回り始める点です。乾いた舗装路では、タイヤが滑るより先にこの点に達します。""",
 [('Load on each wheel','各車輪の荷重',r"\begin{aligned}N_f&=\frac{m(g\,\ell_r+a\,h)}{w}\\N_r&=\frac{m(g\,\ell_f-a\,h)}{w}\end{aligned}"),
  ('Best stop with the front brake','前ブレーキの限界',r"a_{\rm front}=\min\Bigl(\frac{\mu g\,\ell_r}{w-\mu h},\ \frac{g\,\ell_f}{h}\Bigr)"),
  ('Best stop with the rear brake','後ブレーキの限界',r"a_{\rm rear}=\frac{\mu g\,\ell_f}{w+\mu h}"),
  ('Stopping distance','停止距離',r"d=\frac{v^2}{2a}")],
 r'With the center of mass 1.05 m high and 0.62 m behind the front contact on a 1.02 m wheelbase, the rear wheel lifts at \(a=0.62/1.05=0.59\,g\). On dry asphalt (\(\mu=0.8\)) the front brake reaches that limit and stops from 30 km/h in 6.0 m; the rear brake alone gives \(0.8\times0.62/(1.02+0.84)=0.27\,g\) and takes 13.3 m. In the wet (\(\mu=0.3\)) the front brake skids at \(0.17\,g\) and both brakes together give \(0.30\,g\). Sliding back and down to 0.75 m and 0.95 m raises the dry limit to \(0.79\,g\).',
 r'ホイールベース 1.02 m で、重心が高さ 1.05 m、前輪の接地点から 0.62 m 後ろにあるとき、後輪は \(a=0.62/1.05=0.59\,g\) で浮きます。乾いた舗装路（\(\mu=0.8\)）では、前ブレーキはこの限界に達し、30 km/h から 6.0 m で止まります。後ブレーキだけでは \(0.8\times0.62/(1.02+0.84)=0.27\,g\) で、13.3 m かかります。濡れた路面（\(\mu=0.3\)）では、前ブレーキは \(0.17\,g\) で滑り、両方を合わせると \(0.30\,g\) です。体を後ろへ低く移して 0.75 m と 0.95 m にすると、乾いた路面での限界は \(0.79\,g\) に上がります。',
 r'The bicycle and rider are one rigid body on a level road, the tires have a single friction coefficient, and air drag is left out. “Both” means the brakes are shared so that both tires reach their grip together, which is the best any rider could do. In practice the lifting rear wheel gives a warning, and a skilled rider holds the brake just below it.',
 r'自転車と乗り手は水平な路面の上の一つの剛体で、タイヤの摩擦係数は一つとし、空気抵抗は省いています。「両方」は、二つのタイヤが同時にグリップの限界に達するようにブレーキを配分した場合で、乗り手にできる最良のものです。実際には後輪が浮き始めることが警告になり、熟練した乗り手はその直前でブレーキを保ちます。',
 'Why does the front brake stop a bicycle so much better than the rear?','前ブレーキが後ブレーキよりずっとよく効くのはなぜですか？',
 r'Braking shifts weight onto the front wheel and off the rear. Friction is proportional to the load on a tire, so the front tire can deliver more braking force the harder the bicycle brakes, while the rear tire can deliver less and soon skids.',
 r'制動すると、重さは前輪へ移り、後輪から抜けます。摩擦はタイヤにかかる荷重に比例するので、強く制動するほど前のタイヤはより大きな制動力を出せるのに対し、後ろのタイヤは出せる力が小さくなり、すぐに滑ります。',
 [c('mode','Brake','ブレーキ',0,2,1,0,[['front only','前だけ'],['rear only','後だけ'],['both, ideal','両方（理想配分）']]),p('mu',r'Tire grip \(\mu\)',r'タイヤのグリップ \(\mu\)',0.1,1.1,0.02,0.8),p('v','Speed (km/h)','速さ（km/h）',10,70,1,30),p('lf',r'Center of mass behind front contact \(\ell_f\) (m)',r'前輪接地点から重心までの距離 \(\ell_f\)（m）',0.4,0.85,0.01,0.62),p('h',r'Height of center of mass \(h\) (m)',r'重心の高さ \(h\)（m）',0.8,1.35,0.01,1.05)]),
L('bicycle-brake-systems','5. Brake systems: cable rim brakes and hydraulic discs','5. ブレーキの方式：ワイヤー式リムブレーキと油圧ディスク',
 r"""Every bicycle brake turns the grip of a hand into friction on a surface that turns with the wheel, and the engineering is in how the force is multiplied on the way. A rim brake pulls a steel cable: the lever multiplies the hand’s force about four times, the caliper arms a little more, and rubber pads squeeze the rim, which acts as a brake disc almost as large as the wheel.

Try: Switch between the rim brake and the disc brake and compare the clamping force and the pad travel.

A hydraulic disc brake pushes fluid: the lever drives a small master piston, and by Pascal’s principle the same pressure acts on two larger pistons in the caliper, multiplying the force by the ratio of their areas.

The rotor is far smaller than the rim, so the pads must clamp several times harder to give the same force at the tire. The price of multiplying force is always movement: the more a brake multiplies, the less its pads travel, and the closer they must run to the braking surface.""",
 r"""自転車のブレーキはどれも、手の握る力を、車輪とともに回る面の摩擦に変えます。工学的な工夫は、途中で力をどう増やすかにあります。リムブレーキは鋼のワイヤーを引きます。レバーが手の力を約 4 倍にし、キャリパーのアームがさらに少し増やし、ゴムのパッドがリムを挟みます。リムは、車輪とほぼ同じ大きさのブレーキディスクとしてはたらきます。

試す：リムブレーキとディスクブレーキを切り替え、挟む力とパッドの動きを比べてください。

油圧ディスクブレーキは作動油を押します。レバーが小さなマスターピストンを動かし、パスカルの原理によって同じ圧力がキャリパーの二つの大きなピストンにはたらいて、力を面積の比だけ増やします。

ローターはリムよりずっと小さいので、タイヤで同じ力を得るには、パッドは何倍も強く挟まなければなりません。力を増やす代償はいつも動きです。ブレーキが力を増やすほどパッドの動きは小さくなり、パッドは制動面のより近くを通らなければなりません。""",
 [('Force at the tire','タイヤでの力',r"F_{\rm tire}=2\mu N\,\frac{r_b}{r_{\rm tire}}"),
  ('Clamping force on the rim','リムを挟む力',r"N_{\rm rim}=F_h\,k_\ell\,k_c\,\eta"),
  ('Clamping force on the disc','ディスクを挟む力',r"\begin{aligned}N_{\rm disc}&=F_h\,k_\ell\,\eta\,\frac{A_s}{A_m}\\&=F_h\,k_\ell\,\eta\Bigl(\frac{d_s}{d_m}\Bigr)^2\end{aligned}"),
  ('Fluid pressure','作動油の圧力',r"p=\frac{F_h\,k_\ell\,\eta}{A_m}"),
  ('Heating in one stop','一回の制動での温度上昇',r"\Delta T=\frac{\tfrac12mv^2}{m_bc_b}")],
 r'With 60 N at the lever, the rim brake’s cable carries \(60\times4\times0.85=204\) N, each pad presses with 265 N, and friction (\(\mu=0.7\)) gives \(2\times0.7\times265\times0.311/0.34=340\) N at the tire. The disc brake’s master piston sees \(60\times7\times0.95=399\) N, a pressure of 51 bar; each 22 mm piston pushes with \(399\times(22/10)^2=1931\) N, and friction (\(\mu=0.4\)) on a 160 mm rotor gives \(2\times0.4\times1931\times0.068/0.34=309\) N. In the rain the rim brake falls to 146 N and the disc to 270 N. Stopping 80 kg from 40 km/h turns 4.9 kJ into heat: enough to warm a 450 g aluminum rim by 12 K, or a 130 g steel rotor by 83 K.',
 r'レバーに 60 N をかけると、リムブレーキのワイヤーには \(60\times4\times0.85=204\) N がかかり、パッドは 1 枚あたり 265 N で押し、摩擦（\(\mu=0.7\)）によってタイヤでは \(2\times0.7\times265\times0.311/0.34=340\) N になります。ディスクブレーキのマスターピストンには \(60\times7\times0.95=399\) N がかかり、圧力は 51 bar です。直径 22 mm のピストンはそれぞれ \(399\times(22/10)^2=1931\) N で押し、160 mm のローターでの摩擦（\(\mu=0.4\)）によって \(2\times0.4\times1931\times0.068/0.34=309\) N になります。雨の中では、リムブレーキは 146 N に、ディスクは 270 N に下がります。80 kg を 40 km/h から止めると 4.9 kJ が熱になります。これは 450 g のアルミのリムを 12 K、130 g の鋼のローターを 83 K 温める量です。',
 r'Lever ratios, efficiencies and friction coefficients are typical values, not those of a particular product, and real pads change their friction with temperature and wear. The force at the tire is what the brake could deliver: the road and the rider’s height limit what can be used, as the previous experiment shows. The temperature rises assume all the heat stays in the rim or rotor during one stop. The brake drawn is a generic design, with clearances exaggerated as the caption says.',
 r'レバー比、効率、摩擦係数は典型的な値で、特定の製品のものではありません。実際のパッドの摩擦は温度や摩耗で変わります。タイヤでの力は、ブレーキが出しうる力です。実際に使える力は、前の実験で見たように、路面と乗り手の高さで制限されます。温度上昇は、1 回の制動の間、熱がすべてリムまたはローターにとどまると仮定しています。描いているブレーキは一般的な設計で、すき間は説明文のとおり誇張しています。',
 'Why must a disc brake clamp so much harder than a rim brake?','ディスクブレーキがリムブレーキよりずっと強く挟まなければならないのはなぜですか？',
 r'Braking torque is friction force times the radius at which it acts. A rotor’s braking track is about 70 mm from the axle, against about 310 mm for a rim, so for the same torque the friction force, and with it the clamping force, must be four to five times larger. Hydraulics supply that multiplication easily.',
 r'制動トルクは、摩擦力とそれがはたらく半径の積です。ローターの制動面は車軸から約 70 mm、リムでは約 310 mm なので、同じトルクを得るには摩擦力、したがって締め付け力が 4 倍から 5 倍必要です。油圧はこの増力を簡単に実現します。',
 [c('type','Brake','ブレーキ',0,1,1,1,[['cable rim brake','ワイヤー式リムブレーキ'],['hydraulic disc','油圧ディスク']]),p('F','Hand force (N)','手の力（N）',0,150,2,60),c('wet','Conditions','路面の状態',0,1,1,0,[['dry','乾燥'],['wet','雨']]),c('rotor','Rotor diameter','ローターの直径',0,3,1,1,[['140 mm','140 mm'],['160 mm','160 mm'],['180 mm','180 mm'],['203 mm','203 mm']])])])
