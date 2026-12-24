# Addition by hand: the piano (exec'd by build.py). All three labs are 3D.
add_expansion('piano-action','The piano: throwing a hammer and letting it go','ピアノ：ハンマーを投げて手放す',r"""A harpsichord plucks its strings, and however hard the key is pressed the note is almost equally loud. Around 1700 Bartolomeo Cristofori found a way to strike the string instead, and with it a way to play softly and loudly from the same key. The difficulty is that a hammer pressed against a string stops it from sounding. The key has to throw the hammer, let go of it, and catch it.

The machine that does this has a jack, a sprung lever, a leather roller and two small adjusting screws, repeated 88 times. The pianist’s only means of expression is the speed at which the hammer flies.

These experiments press one key slowly enough to see the hammer being let go, follow a felt hammer through the two thousandths of a second in which it touches the string, and turn a tuning pin in an iron frame that carries a pull of twenty tonnes.""",r"""チェンバロは弦をはじくので、鍵をどれだけ強く押しても、音の大きさはほとんど変わりません。1700 年ごろ、バルトロメオ・クリストフォリは、弦をはじく代わりに打つ方法を見つけ、同じ鍵で弱い音も強い音も出せるようにしました。難しいのは、弦に押しつけられたままのハンマーは音を止めてしまうことです。鍵はハンマーを投げ、手放し、受け止めなければなりません。

これを行う機械には、ジャック、ばねのついたレバー、革のローラー、そして 2 つの小さな調整ねじがあり、それが 88 回繰り返されています。奏者が変えられるのは、ハンマーが飛ぶ速さだけです。

ここでの実験では、ハンマーが手放される瞬間が見えるほどゆっくり鍵を押し、フェルトのハンマーが弦に触れている 1000 分の 2 秒をたどり、20 トンの引く力を支える鉄のフレームの上で、チューニングピンを回します。""",'engineering','Levers, waves on a string, frequency, forces and springs','てこ、弦の波、振動数、力とばね','A. Askenfelt (ed.) · Five Lectures on the Acoustics of the Piano (Royal Swedish Academy of Music, KTH Stockholm)','https://www.speech.kth.se/music/5_lectures/contents.html',[
L('pi-action','1. Press a key slowly','1. 鍵をゆっくり押す',
 r"""The key is a lever. When its front goes down, a brass screw near the middle lifts the wippen, and an upright stick on the wippen, the jack, pushes a leather roller under the shank of the hammer. The roller sits only 17 mm from the hammer’s pivot and the head 130 mm from it, so the hammer moves more than five times as far as the key, and as fast.

Try: Drag the key down slowly and stop at about 8 mm, where a pianist feels a faint resistance. Then strike the key.

At that point the toe of the jack meets a fixed button. The wippen goes on rising, the jack is tipped over, and its top slides out from under the roller. The hammer has lost its support 1.5 mm below the string. In a slow press it drops back onto the repetition lever. In a blow it is already flying, and it covers the last stretch alone.

This let-off is the heart of the invention. If the jack stayed in place, the hammer would be pinned against the string and the note would die at once. After the blow the check, a padded block on the key, catches the falling hammer so that it cannot bounce up again.

The sprung lever is there for speed. When the key rises by about a third of its travel, the lever holds the hammer up just long enough for the jack to slip back under the roller, and the note can be struck again.""",
 r"""鍵はてこです。手前が下がると、中央付近の真鍮のねじがウィペンを持ち上げ、ウィペンの上に立つ棒、ジャックが、ハンマーの柄の下にある革のローラーを押します。ローラーはハンマーの回転軸から 17 mm、頭は 130 mm のところにあるので、ハンマーは鍵の 5 倍以上の距離を、5 倍以上の速さで動きます。

試す：鍵をゆっくり下へドラッグし、奏者がかすかな抵抗を感じる 8 mm 付近で止めてください。次に打鍵してみてください。

そこでは、ジャックの足が固定されたボタンに当たります。ウィペンはさらに上がり、ジャックは傾いて、上端がローラーの下から滑り出ます。ハンマーは弦の 1.5 mm 手前で支えを失います。ゆっくり押したときは、レペティションレバーの上に落ちます。打鍵したときはすでに飛んでいて、最後の区間を単独で進みます。

このレットオフが発明の核心です。ジャックがそのままなら、ハンマーは弦に押しつけられ、音はすぐに消えてしまいます。打鍵の後は、鍵の上のパッドのついた木片、バックチェックが、落ちてくるハンマーを受け止め、再びはね上がらないようにします。

ばねのついたレバーは速さのためにあります。鍵が行程の約 3 分の 1 戻ると、このレバーがハンマーを支えている間にジャックがローラーの下に戻り、もう一度打てるようになります。""",
 [('Speed of the hammer','ハンマーの速さ',r"v_{\rm hammer}\approx5\,v_{\rm key}"),
  ('Slowest blow that sounds','音の出る最も遅い打鍵',r"\begin{aligned}\tfrac12mv^2&=mgd\\v&=\sqrt{2gd}\end{aligned}"),
  ('Lever arms','てこの腕',r"\frac{\text{head}}{\text{roller}}=\frac{130}{17}\approx7.6")],
 r'With the let-off set at \(d=1.5\) mm the hammer needs \(\sqrt{2\times9.81\times0.0015}=0.17\) m/s when the jack lets go. In this action a slow press brings the hammer to its highest point, 45.5 mm above rest, when the key is 8.2 mm down: an average ratio of \(45.5/8.2=5.5\). At a key speed of 0.40 m/s the hammer hits at 1.8 m/s after 40 ms, and the key reaches its bed 6 ms later. At 1.0 m/s, about as fast as a key is ever played, the hammer arrives at 4.6 m/s after 16 ms.',
 r'レットオフを \(d=1.5\) mm に合わせると、ジャックが離れるときにハンマーは \(\sqrt{2\times9.81\times0.0015}=0.17\) m/s の速さが必要です。このアクションでは、ゆっくり押すと、鍵が 8.2 mm 下がったときにハンマーが最も高くなり、静止位置から 45.5 mm 上がります。平均の比は \(45.5/8.2=5.5\) です。鍵の速さが 0.40 m/s なら、ハンマーは 40 ms 後に 1.8 m/s で当たり、鍵は 6 ms 後に底に着きます。鍵が弾かれる速さのほぼ上限である 1.0 m/s では、ハンマーは 16 ms 後に 4.6 m/s で届きます。',
 r'The dimensions are typical regulation values for a modern grand (key travel 10 mm, hammer travel 47 mm, let-off 1.5 mm, check 15 mm), and the shapes follow no particular maker. All parts are rigid here. In a real action the shank bends and the felts give, which adds small oscillations and delays, and players speed up a key in many different ways; here it is accelerated evenly up to the let-off. The two let-off screws are found by the program the way a technician would, by adjusting until the gaps are right.',
 r'寸法は現代のグランドピアノの標準的な調整値（鍵の深さ 10 mm、ハンマーの行程 47 mm、レットオフ 1.5 mm、バックチェック 15 mm）で、形は特定の製品のものではありません。ここではすべての部品を変形しないものとしています。実際のアクションでは柄がしなり、フェルトがへこむので、小さな振動や遅れが加わります。また、奏者が鍵を加速させる仕方はさまざまですが、ここではレットオフまで一様に加速しています。2 つのねじの位置は、技術者がするのと同じように、すき間が正しくなるまで動かして求めています。',
 'Why can a pianist not change the sound of a single note after the hammer has been let go?','ハンマーが手放された後では、奏者が 1 つの音の響きを変えられないのはなぜですか？',
 r'After the let-off nothing in the action touches the hammer. Its speed is fixed except for a tiny loss to gravity, so the force on the string and the mixture of partials are already decided.',
 r'レットオフの後は、アクションのどの部品もハンマーに触れていません。重力によるわずかな減速を除けば速さは決まっているので、弦にかかる力も倍音の混ざり方も、すでに決まっています。',
 [p('y','Key depth, slow press (mm)','鍵の深さ、ゆっくり（mm）',0,10,0.05,7.2),p('vk','Key speed of the blow (m/s)','打鍵の鍵の速さ（m/s）',0.02,1,0.01,0.4)]),
L('pi-strike','2. Felt against steel','2. フェルトと鋼',
 r"""When the hammer arrives it does not tap the string and leave. It stays for about two thousandths of a second, pushing the string up while the felt is squeezed flat. During that time two kinks run away from the blow along the string, one toward each end.

Try: Move through the first 5 milliseconds slowly, then raise the speed of the hammer and watch the bars on the right grow.

The kink that sets off toward the near end has only 74 mm to go. It is turned back upside down and returns to the hammer within half a millisecond, long before the hammer has left. Each return changes the push on the felt, and it is these returning kinks that finally throw the hammer off.

Felt is not an ordinary spring. The more it is squeezed the stiffer it becomes, roughly as the 2.5th power of the squeeze. A fast hammer therefore meets a harder felt, and its blow is shorter and more sudden. A sudden push contains more high frequencies, so a loud note is brighter than a soft one. This is what the ear uses to tell a loud piano far away from a soft one close by.

The place of the blow matters as well. A partial that is at rest at the striking point gets no energy. Struck at one eighth of its length, a string is nearly without its eighth partial.""",
 r"""ハンマーは弦を軽くたたいてすぐに離れるわけではありません。約 1000 分の 2 秒の間とどまり、フェルトがつぶれながら弦を押し上げます。その間に、打点から弦に沿って 2 つの折れ目が両端へ走ります。

試す：最初の 5 ミリ秒をゆっくり進めてください。次にハンマーの速さを上げて、右の棒が伸びる様子を見てください。

近い端へ向かう折れ目が進むのは 74 mm だけです。上下が反転してはね返り、ハンマーが離れるずっと前、0.5 ミリ秒以内にハンマーに戻ってきます。戻るたびにフェルトにかかる力が変わり、最後にハンマーをはね返すのは、この戻ってきた折れ目です。

フェルトはふつうのばねではありません。つぶれるほど硬くなり、力はつぶれのおよそ 2.5 乗に比例します。そのため、速いハンマーは硬いフェルトで当たることになり、打撃は短く急になります。急な力は高い振動数を多く含むので、大きな音は小さな音より明るくなります。遠くの大きなピアノの音と近くの小さな音を耳が聞き分けられるのは、このためです。

打つ場所も重要です。打点で動かない倍音には、エネルギーが入りません。長さの 8 分の 1 のところを打たれた弦には、第 8 倍音がほとんどありません。""",
 [('Felt','フェルト',r"F=K\,c^{\,p},\qquad p=2.5"),
  ('Stiff string','かたさのある弦',r"\begin{aligned}\mu\,\ddot u={}&Tu''-EIu''''\\&{}-\text{losses}+F\,\delta(x-x_0)\end{aligned}"),
  ('Hammer','ハンマー',r"M\ddot\eta=-F"),
  ('Speed of the kinks','折れ目の速さ',r"c=\sqrt{T/\mu}"),
  ('Frequencies of the partials','倍音の振動数',r"f_n=nf_1\sqrt{1+Bn^2}")],
 r'For this string \(T=670\) N and \(\mu=6.3\) g/m, so the kinks run at \(c=\sqrt{670/0.0063}=326\) m/s and the fundamental is \(326/(2\times0.62)=263\) Hz, middle C. From the striking point to the near end and back is \(2\times0.0744=0.149\) m, which takes 0.46 ms. A hammer at 2 m/s stays for 2.06 ms, pushes with up to 9.1 N and squeezes the felt by 0.33 mm. At 6 m/s the figures are 1.84 ms, 31 N and 0.54 mm: three times the speed, but more than three times the force.',
 r'この弦では \(T=670\) N、\(\mu=6.3\) g/m なので、折れ目は \(c=\sqrt{670/0.0063}=326\) m/s で走り、基音は \(326/(2\times0.62)=263\) Hz、中央のハです。打点から近い端まで行って戻る距離は \(2\times0.0744=0.149\) m で、0.46 ms かかります。2 m/s のハンマーは 2.06 ms とどまり、最大 9.1 N で押し、フェルトを 0.33 mm つぶします。6 m/s では 1.84 ms、31 N、0.54 mm です。速さは 3 倍ですが、力は 3 倍より大きくなります。',
 r'The string and hammer are published values for the note C4, solved step by step on a grid of 100 points. One string is computed and drawn three times. The model leaves out the slow recovery of real felt, the motion of the bridge, the bending of the hammer’s shank and the coupling between the three strings, and it treats the losses in the string simply. Partials below about −50 dB depend on such details.',
 r'弦とハンマーには、C4 の音について発表されている値を使い、100 点の格子の上で少しずつ計算しています。計算しているのは 1 本の弦で、それを 3 本分描いています。実際のフェルトがゆっくり元に戻る性質、駒の動き、ハンマーの柄のしなり、3 本の弦の結びつきは省いていて、弦の損失は簡単に扱っています。約 −50 dB より小さい倍音は、こうした細部によって変わります。',
 'Why does a harder blow give a brighter sound and not only a louder one?','強い打鍵で、音が大きくなるだけでなく明るくなるのはなぜですか？',
 r'The felt stiffens as it is squeezed, so a fast hammer is thrown back sooner and its push rises and falls more suddenly. A shorter push gives a larger share of the energy to high partials.',
 r'フェルトはつぶれるほど硬くなるので、速いハンマーは早くはね返され、力の立ち上がりと立ち下がりが急になります。短い力ほど、高い倍音に大きな割合のエネルギーを与えます。',
 [p('v','Speed of the hammer (m/s)','ハンマーの速さ（m/s）',0.5,6,0.1,2),p('t','Time since the first touch (ms)','触れてからの時間（ms）',0,8,0.02,0.7),p('pos','Striking point, fraction of the length','打点、長さに対する割合',0.06,0.4,0.01,0.12)]),
L('pi-tuning','3. Twenty tonnes and slow beats','3. 20 トンとゆっくりしたうなり',
 r"""A concert grand has over 230 strings, each pulled tight with some 700 to 1400 newtons. Together they pull with about 200,000 newtons, the weight of twenty tonnes. Wood would slowly give way, and every pitch with it, so since the nineteenth century a cast iron frame has carried the load.

Try: Press Listen, then turn the lever until the beating slows down and stops. Then choose a fifth and find the beating that belongs there.

A tuner turns a steel pin a few millimeters thick, driven into a block of hard wood. The wire is so stiff that a turn of one degree changes the note by a sixth of a semitone. The work is done in hundredths of a degree, far below what the hand can see, and the ear makes it possible.

Two strings that differ by half a hertz drift out of step and back once every two seconds. The sound swells and dies, and the number of these beats is exactly the difference of the two frequencies. When the beats stop, the strings agree.

Other intervals beat too, because their partials meet. In a pure fifth the third partial of the lower note falls on the second of the upper. In equal temperament, where all twelve semitones are alike, no fifth is pure, and the one above middle C should beat 0.89 times a second. Tuners learn those rates and set them by ear.""",
 r"""コンサートグランドには 230 本以上の弦があり、1 本ずつ約 700 から 1400 ニュートンの力で張られています。合計は約 20 万ニュートン、20 トンの重さにあたります。木だけでは少しずつ変形し、すべての音が狂ってしまうので、19 世紀以来、鋳鉄のフレームがこの力を支えています。

試す：「音を聞く」を押し、うなりがゆっくりになって止まるまでレバーを回してください。次に五度を選び、そこにふさわしいうなりを見つけてください。

調律師は、堅い木の板に打ち込まれた、太さ数ミリの鋼のピンを回します。弦はとても硬いので、1 度回すだけで音が半音の 6 分の 1 変わります。作業は 100 分の 1 度の単位で、手の目盛りではとても読み取れません。それを可能にするのが耳です。

振動数が 0.5 ヘルツ違う 2 本の弦は、2 秒ごとに歩調がずれてまた合います。音は大きくなったり小さくなったりし、このうなりの回数は、2 つの振動数の差にちょうど等しくなります。うなりが止まれば、2 本の弦は一致しています。

ほかの音程もうなります。倍音どうしが出会うからです。純正な五度では、低い音の第 3 倍音が高い音の第 2 倍音に重なります。12 の半音がすべて等しい平均律では、純正な五度は 1 つもなく、中央のハの上の五度は 1 秒に 0.89 回うなるのが正しい状態です。調律師はこうした速さを覚え、耳で合わせます。""",
 [('Pitch of a string','弦の音高',r"f=\frac1{2L}\sqrt{\frac T\mu}"),
  ('Small changes','小さな変化',r"\frac{\Delta f}{f}=\frac12\,\frac{\Delta T}{T}"),
  ('Tension from turning the pin','ピンの回転による張力',r"\Delta T=EA\,\frac{r\,\Delta\theta}{L_{\rm wire}}"),
  ('Beats in unison','同じ音のうなり',r"f_{\rm beat}=|f_1-f_2|"),
  ('Beats in a fifth','五度のうなり',r"f_{\rm beat}=|3f_{\rm low}-2f_{\rm high}|")],
 r'The wire is 1.0 mm thick, so \(EA=2\times10^{11}\times7.85\times10^{-7}=1.57\times10^5\) N. One degree on a pin of radius 3.5 mm takes up 0.061 mm of wire, and over 0.78 m of wire that adds \(1.57\times10^5\times0.061/780=12.3\) N to 670. The pitch rises by half of \(12.3/670\), or 0.92 percent, which is 16 cents and 2.4 Hz. To stop a beat of once in two seconds the pin must turn by \(0.5/2.4=0.21\) of a degree. For the fifth: \(3\times261.63-2\times392.00=0.89\) beats a second.',
 r'弦の太さは 1.0 mm なので \(EA=2\times10^{11}\times7.85\times10^{-7}=1.57\times10^5\) N です。半径 3.5 mm のピンを 1 度回すと、弦を 0.061 mm 巻き取ります。長さ 0.78 m の弦では、張力 670 N に \(1.57\times10^5\times0.061/780=12.3\) N が加わります。音高は \(12.3/670\) の半分、0.92 パーセント上がり、16 セント、2.4 Hz にあたります。2 秒に 1 回のうなりを止めるには、ピンを \(0.5/2.4=0.21\) 度回せばよいことになります。五度では \(3\times261.63-2\times392.00=0.89\) 回です。',
 r'The number of strings and their tensions are a smooth sketch of a concert grand, adding up to about 206 kN; published totals are near 210 kN. The shape of the case and the frame is generic, and the frame is drawn without its lettering and smaller ribs. The wire is taken to slide freely over its bearings, while in a real piano friction and twisting of the pin make the pitch lag behind the lever. Inharmonicity, which leads tuners to stretch their octaves a little, is left out of the beat rates.',
 r'弦の数と張力は、コンサートグランドをなめらかに近似したもので、合計は約 206 kN です。発表されている合計は約 210 kN です。箱とフレームの形は一般的なもので、フレームの文字や細かいリブは省いています。弦は支点の上を自由に滑るとしていますが、実際のピアノでは、摩擦とピンのねじれのために、音高はレバーより遅れて変わります。調律師がオクターブを少し広げる理由になる非調和性は、うなりの計算に入れていません。',
 'Two strings beat three times a second. What do you know about their frequencies?','2 本の弦が 1 秒に 3 回うなっています。振動数について何が分かりますか？',
 r'They differ by exactly 3 Hz. The beats do not say which one is higher: a tuner finds out by turning the pin and hearing whether the beats slow down or speed up.',
 r'ちょうど 3 Hz 違います。どちらが高いかは、うなりからは分かりません。調律師はピンを回し、うなりが遅くなるか速くなるかを聞いて確かめます。',
 [p('pin','Turn of the pin (°)','ピンの回転（°）',-1,1,0.005,0.21),c('iv','Interval','音程',0,2,1,0,[['Same note','同じ音'],['Fifth, C to G','五度、ハとト'],['Major third, C to E','長三度、ハとホ']]),c('show','Color of the strings','弦の色',0,1,1,0,[['Steel and copper','鋼と銅'],['Tension','張力']])])])
