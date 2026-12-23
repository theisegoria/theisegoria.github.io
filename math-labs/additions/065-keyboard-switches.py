# Addition by hand: mechanical keyboard switches (exec'd by build.py). Lab 1 is 3D.
add_expansion('keyboard-switches','Keyboard switches: springs, contacts and the key matrix','キーボードのスイッチ：ばね、接点、キーマトリクス',r"""A key on a mechanical keyboard is a small machine with one job: to close an electrical contact at a known point in its travel and to tell your finger that it has done so. A spring pushes back, a plastic stem slides in a housing, and a leg on the stem releases a strip of sprung metal that snaps against a contact.

Everything a typist feels, from the weight of the key to the bump or click halfway down, is the shape of one curve of force against distance.

Behind the switch are two problems in electronics. Metal contacts do not close cleanly; they bounce for a few thousandths of a second, and the keyboard must not mistake the bounces for extra presses. And a hundred keys must be read through twenty wires, which works until three keys held together fool the keyboard into seeing a fourth. These experiments press a switch, clean up its signal, and wire the matrix.""",r"""メカニカルキーボードのキーは、一つの仕事をする小さな機械です。押し下げる途中の決まった位置で電気接点を閉じ、それが済んだことを指に伝えます。ばねが押し返し、樹脂の軸がハウジングの中を滑り、軸の脚がばね性のある金属の板を放すと、板がはじけて接点に当たります。

キーの重さから、途中のこつんという感触やクリック音まで、打つ人が感じるものはすべて、距離に対する力の一本の曲線の形です。

スイッチの後ろには、電子回路の問題が二つあります。金属の接点はきれいには閉じず、1000 分の数秒の間はね返ります。キーボードは、このはね返りを余分な押下と間違えてはなりません。また、100 個のキーを 20 本の配線で読まなければなりません。これはうまくいきますが、三つのキーを同時に押すと、キーボードが四つ目のキーも押されたと誤認することがあります。ここでの実験では、スイッチを押し、その信号を整え、マトリクスを配線します。""",'engineering','Hooke’s law and work, geometric series, logic levels','フックの法則と仕事、等比級数、論理レベル','J. Ganssle · A Guide to Debouncing','http://www.ganssle.com/debouncing.htm',[
L('switch-force-curve','1. The switch and its force curve','1. スイッチと力の曲線',
 r"""The spring inside a switch is already squeezed a little when the key is at rest, so the key resists from the first touch, and its force then rises steadily with travel: that straight line is a linear switch. A tactile switch adds a bump.

Try: Press each kind of switch slowly and compare the curve on the way down with the curve on the way back.

A sloped leg on the stem has to push a bent metal leaf aside to get past, which adds force just before the contacts close and removes it just after, so the finger feels the key give way at the moment it registers. A clicky switch stores that energy in a separate part that is released all at once and strikes the housing.

Friction between stem and housing opposes motion both ways, so the curve on the way back up lies below the curve on the way down. The area under the downward curve is the work the finger does; the area between the two is what is lost.""",
 r"""スイッチの中のばねは、キーが静止しているときにもすでに少し縮められているので、キーは触れた瞬間から押し返し、その力は押し下げるにつれて一定の割合で増えます。この直線がリニアスイッチです。タクタイルスイッチは、これにこぶを加えます。

試す：それぞれのスイッチをゆっくり押し、押し下げるときと戻るときの曲線を比べてください。

軸の斜めの脚が、曲げた金属の板を押しのけて通り抜けなければならないので、接点が閉じる直前に力が増え、直後に減ります。そのため指は、キーが入力された瞬間にキーが抜けるように感じます。クリッキースイッチは、そのエネルギーを別の部品に蓄え、一気に放してハウジングを打たせます。

軸とハウジングの間の摩擦は、どちら向きの動きにも逆らうので、戻るときの曲線は押し下げるときの曲線より下にあります。押し下げるときの曲線の下の面積が指のする仕事で、二つの曲線の間の面積が失われる分です。""",
 [('Force going down','押し下げるときの力',r"F_{\downarrow}(x)=F_0+kx+F_{\rm bump}(x)+F_{\rm fric}"),
  ('Force coming back','戻るときの力',r"F_{\uparrow}(x)=F_0+kx+F'_{\rm bump}(x)-F_{\rm fric}"),
  ('Work of the finger','指のする仕事',r"W=\int_0^{4\,\mathrm{mm}}F_{\downarrow}\,dx"),
  ('Unit','単位',r"1\ \mathrm{cN\,mm}=0.01\ \mathrm{mJ}")],
 r'A linear switch rated 45 cN has a spring that gives 30 cN at rest and 7.5 cN more per millimeter, so with 3 cN of friction the finger feels 33 cN at the top, 48 cN at the 2 mm actuation point and 63 cN at the bottom; a full press takes 1.92 mJ, of which 1.68 mJ comes back and 0.24 mJ is lost. The tactile version peaks at 60 cN at 1.3 mm and has dropped to 43 cN by the actuation point; the clicky one peaks at 66 cN at 1.5 mm. Ten thousand keystrokes, a long day of typing, cost about 20 joules.',
 r'45 cN のリニアスイッチのばねは、静止時に 30 cN、そこから 1 mm ごとに 7.5 cN ずつ力が増えます。摩擦が 3 cN なら、指が感じる力は、いちばん上で 33 cN、2 mm の作動点で 48 cN、底で 63 cN です。底まで押すのに 1.92 mJ の仕事が必要で、そのうち 1.68 mJ が戻り、0.24 mJ が失われます。タクタイルでは 1.3 mm で 60 cN の頂上があり、作動点では 43 cN まで下がります。クリッキーでは 1.5 mm で 66 cN の頂上があります。1 万回の打鍵、つまり長い一日のタイピングでも、仕事は約 20 ジュールです。',
 r'The switch is a generic design of the common cross-stem pattern, with representative dimensions, and the bump is a smooth curve fitted to the general shape of published force curves, not a model of the leaf itself. Real curves vary between makers and between individual switches, and the sound of a switch, which matters as much to many typists, is not modeled.',
 r'スイッチは、広く使われている十字軸の形式の一般的な設計で、寸法は代表的なものです。こぶは、公表されている力の曲線のおおよその形に合わせた滑らかな曲線で、接点板そのものをモデル化したものではありません。実際の曲線は、メーカーごとにも、個々のスイッチごとにも異なります。多くの人にとって同じくらい大切なスイッチの音は、モデル化していません。',
 'Why does a tactile switch let you type without pressing each key to the bottom?','タクタイルスイッチでは、キーを底まで押し込まなくても入力できるのはなぜですか？',
 r'The contacts close about halfway down, and the bump is placed just before that point. The finger feels the force rise and then fall away as the key registers, and can stop there. A linear switch registers at the same depth but gives no signal, so most people press on until the stem hits the bottom.',
 r'接点は押し下げの中ほどで閉じ、こぶはその直前に置かれています。指は、キーが入力される瞬間に力が増えてから抜けるのを感じ、そこで止めることができます。リニアスイッチも同じ深さで入力されますが、合図がないので、ほとんどの人は軸が底に当たるまで押し続けます。',
 [c('type','Switch type','スイッチの種類',0,2,1,1,[['linear','リニア'],['tactile','タクタイル'],['clicky','クリッキー']]),p('x','Key travel (mm)','キーの押し下げ（mm）',0,4,0.05,1.2),p('fa','Spring force at 2 mm (cN)','2 mm でのばねの力（cN）',35,80,1,45),p('xa','Actuation point (mm)','作動点（mm）',1.2,2.2,0.1,2)]),
L('contact-bounce','2. Contact bounce and debouncing','2. 接点のはね返りとデバウンス',
 r"""When the leaf snaps onto the fixed contact it arrives with some speed, and like a dropped ball it rebounds. For a few milliseconds the circuit makes and breaks several times, each rebound shorter than the last, before the leaf comes to rest. A controller that samples the key a thousand times a second sees every one of these as a press and a release.

Try: Switch between eager and deferred debouncing and compare the delay and the false presses.

Debouncing is the rule it uses to ignore them. An eager debouncer reports the key on the first closure and then refuses to look again for a set time; it adds no delay, but a single spike of interference counts as a press. A deferred debouncer reports a change only after the signal has held steady for a set time; it cannot be fooled by a spike, and it is always late by that time. Either way the time must outlast the longest bounce the switch will ever produce.""",
 r"""接点板が固定接点にはじけて当たるとき、板には速さがあり、落としたボールのようにはね返ります。板が落ち着くまでの数ミリ秒の間、回路は何度もつながったり切れたりし、はね返りは一回ごとに短くなります。毎秒 1000 回キーを読むコントローラーには、その一つ一つが押下と解放に見えます。

試す：先行型と遅延型のデバウンスを切り替え、遅れと誤った押下を比べてください。

デバウンスは、それらを無視するための決まりです。先行型は、最初に閉じた時点でキーを報告し、その後は決めた時間だけ信号を見ません。遅れは加わりませんが、干渉による一瞬のパルスも押下として数えてしまいます。遅延型は、信号が決めた時間だけ安定してから変化を報告します。一瞬のパルスにはだまされませんが、必ずその時間だけ遅れます。どちらの場合も、その時間は、スイッチが生じうる最も長いはね返りより長くなければなりません。""",
 [('Length of each bounce','各はね返りの長さ',r"\tau_n=\tau_0\,e^{\,n}"),
  ('Time to settle','落ち着くまでの時間',r"t_{\rm settle}\approx\sum_{n\ge0}\tau_0e^{\,n}=\frac{\tau_0}{1-e}"),
  ('Time between scans','走査の間隔',r"t_{\rm scan}=\frac{1}{f_{\rm scan}}")],
 r'With a first rebound of 0.8 ms and each one 0.55 of the last, the open intervals alone add up to \(0.8/(1-0.55)=1.8\) ms and, with the brief contacts in between, the leaf settles after 5.2 ms and 7 rebounds. Scanned at 1000 Hz, an eager debouncer reports the press 0.4 ms after first contact, but needs at least 3 ms of lock-out or it reports the key twice. A deferred debouncer set to 5 ms reports once, 8.4 ms after first contact. A worn switch with rebounds of 2 ms and a ratio of 0.75 takes 13.7 ms to settle, and the eager debouncer at 5 ms types the letter twice.',
 r'最初のはね返りが 0.8 ms で、一回ごとに前の 0.55 倍になるとき、開いている時間だけを合計すると \(0.8/(1-0.55)=1.8\) ms です。その間の短い接触も含めると、接点板は 7 回はね返って 5.2 ms 後に落ち着きます。1000 Hz で走査すると、先行型は最初の接触から 0.4 ms 後に押下を報告しますが、無視する時間が 3 ms 以上なければ、キーを 2 回報告します。5 ms に設定した遅延型は、最初の接触から 8.4 ms 後に 1 回だけ報告します。はね返りが 2 ms、比が 0.75 の摩耗したスイッチでは、落ち着くまでに 13.7 ms かかり、5 ms の先行型は文字を 2 回入力します。',
 r'The bounce pattern is an idealized bouncing-ball sequence that repeats exactly; a real switch bounces differently on every press and on release as well as on closing. Controllers often combine the two methods, and they also add the time to send the report to the computer, which is not included.',
 r'はね返りのパターンは、弾むボールを理想化した列で、毎回まったく同じです。実際のスイッチは、押すたびに違うはね返り方をし、閉じるときだけでなく離すときにもはね返ります。コントローラーは二つの方式を組み合わせることが多く、またコンピューターに報告を送る時間も加わりますが、それはここに含めていません。',
 'Why does an old keyboard start typing a letter twice from one press?','古いキーボードが、1 回押しただけで同じ文字を 2 回入力するようになるのはなぜですか？',
 r'Its contacts have worn or become dirty and now bounce for longer than they did when new. If the bouncing lasts longer than the time the keyboard has been set to ignore after the first closure, a late rebound is read as the key being released and pressed again.',
 r'接点が摩耗したり汚れたりして、新品のときより長くはね返るようになったからです。はね返りが、最初に閉じた後にキーボードが信号を無視するよう設定された時間より長く続くと、遅れて起きたはね返りが、キーを離してもう一度押したものとして読まれます。',
 [p('t0','First rebound lasts (ms)','最初のはね返りの長さ（ms）',0.2,2.5,0.1,0.8),p('e','Each rebound as a fraction of the last','はね返りが前回の何倍になるか',0.3,0.85,0.05,0.55),p('n','Debounce time (ms)','デバウンス時間（ms）',0,20,0.5,5),c('scan','Scan rate','走査周波数',0,4,1,2,[['125 Hz','125 Hz'],['500 Hz','500 Hz'],['1000 Hz','1000 Hz'],['4000 Hz','4000 Hz'],['8000 Hz','8000 Hz']])]),
L('key-matrix','3. The key matrix and ghosting','3. キーマトリクスとゴースト',
 r"""Giving every key its own wire to the controller would need more than a hundred pins. Keyboards instead lay the switches out electrically as a grid: each switch joins one row wire to one column wire. The controller puts a voltage on one column, looks at which rows show it, and moves on to the next column, covering the whole board thousands of times a second.

Try: Hold down three keys at the corners of a rectangle and watch the fourth appear.

The saving is large, since rows plus columns grows only as the square root of the number of keys. The cost appears when several keys are down. A closed switch conducts both ways, so current put on one column can run along a row through one pressed key, back up another column through a second, and along a different row through a third, making that row light up for a column where no key is pressed. A diode in series with every switch, allowing current one way only, removes the false paths.""",
 r"""すべてのキーに専用の配線をコントローラーまで引くと、100 本を超える端子が必要になります。そこでキーボードは、スイッチを電気的に格子状に並べます。各スイッチは、1 本の行の配線と 1 本の列の配線をつなぎます。コントローラーは 1 本の列に電圧をかけ、どの行にそれが現れるかを見て、次の列へ移ります。これを毎秒数千回、全体について繰り返します。

試す：長方形の三つの角にあるキーを押したままにし、四つ目が現れる様子を見てください。

行と列の本数の和はキーの数の平方根でしか増えないので、節約は大きくなります。代償が現れるのは、複数のキーが押されたときです。閉じたスイッチは両方向に電流を流すので、ある列にかけた電流が、押された一つ目のキーを通って行を伝わり、二つ目のキーを通って別の列を逆にたどり、三つ目のキーを通って別の行へ流れることがあります。すると、キーが押されていない列について、その行が反応してしまいます。すべてのスイッチに直列にダイオードを入れて電流を一方向にだけ流せば、この誤った経路はなくなります。""",
 [('Number of pins','端子の数',r"\text{pins}=r+c"),
  ('Fewest pins','最少の端子数',r"r\,c\ge N\ \Rightarrow\ \text{pins}\approx2\sqrt N"),
  ('What the controller reads','コントローラーが読むもの',r"\begin{aligned}&\text{read}(r,c)\iff\\&\quad\text{row } r \text{ and column } c\\&\quad\text{ are joined through closed switches}\end{aligned}")],
 r'In the 4 by 5 matrix, 20 keys use 9 pins. Press Q, W and S: Q and W share a row, W and S share a column, so the row of S is joined to the column of Q and the key A at their crossing reads as pressed although it is not. With diodes only Q, W and S are read. Three keys that share no row or column, such as 1, W and D, cause no ghost. A full-size keyboard of 104 keys needs 21 pins as an 11 by 10 matrix, against 104 pins wired singly, and 11 pins by the paired-pin scheme.',
 r'4 行 5 列のマトリクスでは、20 個のキーに 9 本の端子を使います。Q、W、S を押すと、Q と W は行を共有し、W と S は列を共有するので、S の行が Q の列とつながり、その交点にある A のキーが、押されていないのに押されたと読まれます。ダイオードがあれば、読まれるのは Q、W、S だけです。1、W、D のように、行も列も共有しない三つのキーではゴーストは生じません。104 キーのフルサイズキーボードは、11 行 10 列のマトリクスなら 21 本の端子で済みます。1 本ずつ配線すれば 104 本、端子の組を使う方式なら 11 本です。',
 r'The matrix is idealized: a real controller sets thresholds on the row voltages and takes time for each column to settle, and keyboards without diodes add rules that block doubtful combinations. The paired-pin scheme, known as charlieplexing, is rare for keys and common for small LED displays.',
 r'マトリクスは理想化しています。実際のコントローラーは、行の電圧にしきい値を設け、各列が落ち着くのを待つ時間を取ります。ダイオードのないキーボードは、疑わしい組み合わせを遮断する決まりを加えています。端子の組を使う方式はチャーリープレクシングと呼ばれ、キーにはあまり使われず、小さな LED 表示によく使われます。',
 'Why do some keyboards fail to register certain combinations of three keys?','キーボードの中に、特定の三つのキーの組み合わせを認識しないものがあるのはなぜですか？',
 r'Their switches share row and column wires without diodes. When three pressed keys sit at three corners of a rectangle in that grid, current finds a path through all three to the fourth corner, which then looks pressed. To avoid typing a key that was not pressed, the keyboard discards the doubtful combination.',
 r'スイッチが、ダイオードなしで行と列の配線を共有しているからです。押された三つのキーが格子の中で長方形の三つの角にあると、電流は三つすべてを通って四つ目の角への経路を見つけ、そこも押されたように見えます。押されていないキーを入力しないように、キーボードはその疑わしい組み合わせを捨てます。',
 [p('k1','First key held (position 0 to 19; −1 for none)','押している一つ目のキー（位置 0 から 19、なしは −1）',-1,19,1,5),p('k2','Second key held','押している二つ目のキー',-1,19,1,6),p('k3','Third key held','押している三つ目のキー',-1,19,1,11),c('di','Wiring','配線',0,1,1,0,[['no diodes','ダイオードなし'],['a diode on every switch','すべてのスイッチにダイオード']])])])
