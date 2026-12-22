# Addition by hand: the zipper (exec'd by build.py). Lab 1 is 3D.
add_expansion('zippers','Zippers: a wedge that locks hooks','ファスナー：かぎをかみ合わせるくさび',r"""A zipper is two rows of identical hooks and a wedge. Each tooth has a bump on one face and a hollow on the other, and when the rows are meshed every bump sits in the hollow of the tooth above it on the other side.

Once in, a tooth cannot be pulled straight out sideways, because its neighbors are in the way; it can only leave by tilting, and it can only tilt if the tape it is fixed to is bent. The slider is the one place where the tapes are bent, and it bends them just enough, one tooth at a time.

These experiments run a slider along a chain, treat the slider as the wedge it is, and find how sharply a tape must curve before its teeth let go.""",r"""ファスナーは、同じ形のかぎを並べた二つの列と、一つのくさびでできています。それぞれの務歯（エレメント）は、一方の面に突起、もう一方の面にくぼみがあり、列がかみ合うと、すべての突起が、反対側の一つ上の務歯のくぼみに収まります。

いったん入った務歯は、隣の務歯が邪魔になるので、まっすぐ横には引き抜けません。抜けるには傾くしかなく、傾くには、務歯が付いているテープが曲がらなければなりません。テープが曲がる唯一の場所がスライダーで、スライダーは、務歯を一つずつ、ちょうど必要なだけ曲げます。

ここでの実験では、スライダーを列に沿って動かし、スライダーをくさびとして扱い、務歯が外れるにはテープをどれだけきつく曲げなければならないかを求めます。""",'engineering','Forces on an inclined plane, friction, arcs and angles','斜面にかかる力、摩擦、弧と角度','G. Sundback · Separable fastener, US Patent 1,219,881 (1917)','https://patents.google.com/patent/US1219881A/en',[
L('zipper-teeth','1. Teeth and slider','1. 務歯とスライダー',
 r"""The teeth on the two tapes are identical and equally spaced, but one row is shifted by half a space, so that along the closed chain they alternate: left, right, left, right. The slider is a flat box with one opening at the bottom and two at the top, divided by a wedge.

Try: Move the slider up and down the chain and watch the teeth fan apart as they enter it and close round one another as they leave.

As it is pulled upward, the separate rows enter the two upper openings and are guided along curved walls toward the single lower one. Because the rows arrive at an angle, the teeth of each are fanned apart at their tips. Into each widened gap the head of a tooth from the other row is pushed, and as the channel straightens, the gap closes round it.

Pulled downward, the wedge at the top drives between the rows and the same motion runs in reverse. Nothing about the teeth is asymmetric between closing and opening; only the direction of travel differs.""",
 r"""二つのテープの務歯は同じ形で、同じ間隔で並んでいますが、一方の列は半分だけずれています。そのため、閉じた列では、左、右、左、右と交互に並びます。スライダーは平たい箱で、下に一つ、上に二つの開口があり、上はくさびで仕切られています。

試す：スライダーを列に沿って上下に動かし、務歯が入るところで扇形に開き、出るところで互いにかみ合うのを見てください。

スライダーを上へ引くと、別々の列が上の二つの開口から入り、曲がった壁に沿って、下の一つの開口へ導かれます。列は斜めに入ってくるので、それぞれの列の務歯は、先端が扇形に開きます。広がったすき間に、反対側の列の務歯の頭が押し込まれ、通路がまっすぐになるにつれて、すき間はその周りで閉じます。

下へ引くと、上のくさびが列の間に割り込み、同じ動きが逆向きに進みます。閉じるときと開くときで、務歯に非対称なところはありません。違うのは、進む向きだけです。""",
 [('Spacing in the chain','閉じた列の間隔',r"p_{\rm chain}=\tfrac12\,p_{\rm tape}"),
  ('Shape of the tape','テープの形',r"\begin{aligned}x(u)&=\int_0^{u}\sin\psi(s)\,ds\\z(u)&=\int_0^{u}\cos\psi(s)\,ds\end{aligned}")],
 r'In this zipper the teeth are 4 mm apart on each tape, so along the closed chain a tooth comes every 2 mm. Each row turns through 27° inside the slider. Three units of length beyond the throat, that is 15 mm along a row, the row has moved 5.2 mm sideways and 13.8 mm upward, and the two rows are 10.5 mm apart.',
 r'このファスナーでは、それぞれのテープ上で務歯が 4 mm 間隔に並んでいるので、閉じた列では 2 mm ごとに務歯が来ます。それぞれの列は、スライダーの中で 27° 曲がります。列に沿って、のどから 15 mm 進むと、列は横に 5.2 mm、上に 13.8 mm 移動していて、二つの列は 10.5 mm 離れています。',
 r'The zipper is a chunky metal one drawn larger than life, with the front plate of the slider made transparent. The teeth are simplified to a block, a clamp and a rounded head; real ones are stamped with a precise bump and socket. Coil zippers, where each row is one continuous spiral of nylon, work on the same principle.',
 r'ファスナーは、太い金属製のものを実物より大きく描き、スライダーの前の板を透明にしています。務歯は、本体、テープを挟む部分、丸い頭に単純化しています。実際の務歯は、正確な突起とくぼみを持つように打ち抜かれています。それぞれの列が一本の連続したナイロンのらせんでできているコイルファスナーも、同じ原理で動きます。',
 r'Why can the two rows of a zipper be made from the same teeth, with no left and right?',r'ファスナーの二つの列を、左右の区別なく同じ務歯で作れるのはなぜですか。',
 r'Each tooth has its bump on top and its hollow underneath, so a tooth on either side presents a bump to the tooth above it and a hollow to the one below. Turning a row over to face the other way changes nothing about that, and the half-space shift places every bump under a hollow.',
 r'それぞれの務歯は、上に突起、下にくぼみがあります。そのため、どちら側の務歯も、上の務歯には突起を、下の務歯にはくぼみを向けます。列を裏返して向かい合わせにしても、このことは変わりません。半分だけずらすことで、すべての突起がくぼみの下に来ます。',
 [p('pos','Slider position (0 = bottom, 1 = top)','スライダーの位置（0 = 下、1 = 上）',0,1,0.02,0.5)]),
L('slider-wedge','2. The slider is a wedge','2. スライダーはくさびである',
 r"""Where the two rows meet, the cloth is trying to pull them apart, and the walls of the slider have to push them together. Those walls are inclined to the direction of travel, so the slider is a wedge: a pull along the zipper becomes a push across it.

Try: Narrow the angle of the Y until it is less than the angle of friction, and see that a sideways pull can no longer move the slider.

If the walls make a half-angle \(\alpha\) with the chain and the coefficient of friction is \(\mu\), then to close two rows that each resist with a sideways force \(N\) takes a pull of \(2N\tan(\alpha+\phi)\), where \(\tan\phi=\mu\). A narrow Y gives a large sideways force for a small pull.

The same reasoning tells what happens when the slider is let go. The tapes push back on the walls, and that push has a component down the zipper of \(2N\tan(\alpha-\phi)\). If the half-angle is less than the angle of friction this is not positive, and no sideways pull can move the slider.""",
 r"""二つの列が出会うところでは、布が列を引き離そうとしていて、スライダーの壁が列を押し合わせなければなりません。壁は進む向きに対して傾いているので、スライダーはくさびです。ファスナーに沿って引く力が、横に押す力に変わります。

試す：Y 字の角度を摩擦角より小さくして、横に引いてもスライダーが動かなくなることを確かめてください。

壁が列に対して半角 \(\alpha\) をなし、摩擦係数が \(\mu\) のとき、それぞれ横向きの力 \(N\) で抵抗する二つの列を閉じるには、\(2N\tan(\alpha+\phi)\) の引く力が必要です。ここで \(\tan\phi=\mu\) です。狭い Y 字は、小さな引く力で大きな横向きの力を生みます。

同じ考え方で、スライダーを離したときに何が起こるかも分かります。テープは壁を押し返し、その力には、ファスナーに沿って下向きの成分 \(2N\tan(\alpha-\phi)\) があります。半角が摩擦角より小さければ、これは正にならず、どれほど横に引いてもスライダーは動きません。""",
 [('Pull to close','閉じるのに必要な力',r"F_{\rm pull}=2N\tan(\alpha+\phi)"),
  ('Push back down','下へ押し戻す力',r"F_{\rm back}=2N\tan(\alpha-\phi)"),
  ('Angle of friction','摩擦角',r"\tan\phi=\mu"),
  ('Length of the wedge','くさびの長さ',r"\ell=\frac{s}{\tan\alpha}")],
 r'With \(\mu=0.2\) the angle of friction is 11.3°. For a half-angle of 25° and 20 N of sideways pull on each tape, the pull to close is \(2\times20\times\tan36.3^\circ=29.4\) N and the push back on a free slider is \(2\times20\times\tan13.7^\circ=9.7\) N. Bringing the rows together through 3 mm takes arms \(3/\tan25^\circ=6.4\) mm long. At 10° the pull falls to 15.6 N and the slider locks itself, but the arms must be 17 mm long.',
 r'\(\mu=0.2\) のとき、摩擦角は 11.3° です。半角が 25° で、それぞれのテープが横に 20 N で引いているとき、閉じるために引く力は \(2\times20\times\tan36.3^\circ=29.4\) N、離したスライダーを押し戻す力は \(2\times20\times\tan13.7^\circ=9.7\) N です。3 mm の重なりを通して列を合わせるには、\(3/\tan25^\circ=6.4\) mm の腕が必要です。10° では、引く力は 15.6 N に下がり、スライダーは自分で止まりますが、腕は 17 mm 必要です。',
 r'The slider is treated as a plain wedge with flat walls and one coefficient of friction. The sideways force is that of the tapes over the short length inside the slider, not the tension in the whole garment, and the small effort of tilting each tooth into place is left out.',
 r'スライダーは、平らな壁と一つの摩擦係数を持つ単純なくさびとして扱っています。横向きの力は、衣服全体の張力ではなく、スライダーの中の短い区間でテープが及ぼす力です。務歯を一つずつ傾けて収めるための小さな力は、含めていません。',
 r'Jeans zippers have a small pin inside the slider that drops between the teeth when the tab hangs down. Why is it needed?',r'ジーンズのファスナーには、引き手が下がっているときに務歯の間に落ちる小さな爪が、スライダーの中にあります。なぜ必要なのですか。',
 r'A practical slider is short, so its Y is wider than the angle of friction, and tension across the fly would push it slowly downward. The pin blocks the slider against the teeth until the tab is lifted to pull it out.',
 r'実用的なスライダーは短いので、Y 字は摩擦角より広く、前立てを横に引く張力が、スライダーをゆっくり押し下げます。爪は、引き手を持ち上げて抜くまで、スライダーを務歯に引っ掛けて止めます。',
 [p('al','Half-angle of the Y (degrees)','Y 字の半角（度）',5,50,1,25),p('mu','Coefficient of friction','摩擦係数',0.05,0.5,0.05,0.2),p('N','Sideways pull on each tape (N)','それぞれのテープが横に引く力（N）',5,40,1,20)]),
L('tooth-interlock','3. Why closed teeth hold','3. 閉じた務歯が外れない理由',
 r"""In the closed chain each head lies in the slot between two teeth of the other row, with its bump in the hollow of the tooth above. To come out sideways the head would have to push those two teeth apart by the height of the bump, and it cannot, because they are clamped to a tape that does not stretch.

Try: Tighten the bend until the slots open by the height of the bump, then change the length and spacing of the teeth.

But the teeth stand out from the tape like spokes. If the tape is bent into an arc with the teeth on the outside, their tips move apart while their roots stay the same distance along the tape.

For teeth of length \(L\) spaced \(P\) apart on a bend of radius \(R\), each slot widens at the tip by \(PL/R\). When that reaches the height of the bump the head can pass. A zipper is designed so that this radius is far tighter than any curve the garment takes, and is met only inside the slider.""",
 r"""閉じた列では、それぞれの頭が、反対側の列の二つの務歯の間のすき間に入り、突起は一つ上の務歯のくぼみに収まっています。横に抜けるには、頭がその二つの務歯を、突起の高さだけ押し広げなければなりません。しかし、務歯は伸びないテープに固定されているので、それはできません。

試す：すき間が突起の高さだけ開くまで、曲げをきつくしてください。次に、務歯の長さと間隔を変えてください。

一方、務歯は、車輪のスポークのようにテープから突き出ています。務歯を外側にしてテープを弧に曲げると、根元はテープに沿って同じ間隔のまま、先端は互いに離れます。

長さ \(L\) の務歯が間隔 \(P\) で並び、半径 \(R\) で曲がっているとき、それぞれのすき間は先端で \(PL/R\) だけ広がります。これが突起の高さに達すると、頭が通れます。ファスナーは、この半径が、衣服が取るどんな曲がりよりもずっときつくなるように設計されていて、その曲がりが現れるのはスライダーの中だけです。""",
 [('Widening at the tip','先端での広がり',r"\Delta=\frac{PL}{R}"),
  ('Radius that lets go','外れる半径',r"R_{\rm crit}=\frac{PL}{b}"),
  ('Teeth in a length','務歯の数',r"n=\frac{2\ell}{P}")],
 r'Teeth 3 mm long and 2.6 mm apart with a bump of 0.35 mm let go when the tape is bent tighter than \(2.6\times3/0.35=22\) mm. At a radius of 30 mm the slots widen by only 0.26 mm and the chain stays locked. Ten centimeters of closed chain holds \(2\times100/2.6=77\) teeth, so a pull of 200 N across it puts 2.6 N on each.',
 r'長さ 3 mm、間隔 2.6 mm、突起 0.35 mm の務歯は、テープを \(2.6\times3/0.35=22\) mm よりきつく曲げると外れます。半径 30 mm では、すき間は 0.26 mm しか広がらず、列はかみ合ったままです。閉じた列 10 cm には \(2\times100/2.6=77\) 個の務歯があるので、200 N で横に引くと、1 個あたり 2.6 N がかかります。',
 r'The teeth are rigid rectangles on a tape that bends but does not stretch, and the load is shared equally between them. In a real zipper the tape and its stitching give a little, the load concentrates near the ends, and failure usually begins where one tooth is missing or bent.',
 r'務歯は、曲がるが伸びないテープに付いた、変形しない長方形とし、力は均等に分かれるとしています。実際のファスナーでは、テープと縫い目がわずかに伸び、力は端の近くに集中し、破損はたいてい、務歯が一つ欠けたり曲がったりした場所から始まります。',
 r'A closed zipper can be forced open by folding it sharply back on itself at one point. Why does that work?',r'閉じたファスナーは、一か所を鋭く折り返すと、無理に開けられます。なぜですか。',
 r'Folding bends the tape to a radius of a few millimeters with the teeth on the outside, far tighter than the critical radius. The slots at the fold open wider than the bumps, the teeth there fall apart, and the rest can then be peeled open from that point.',
 r'折り返すと、務歯を外側にして、テープが数ミリメートルの半径に曲がります。これは、臨界の半径よりずっときつい曲がりです。折り目のすき間は突起より大きく開き、そこの務歯が外れ、残りはその場所からはがすように開けられます。',
 [p('R','Radius of the bend (mm)','曲げの半径（mm）',5,100,1,30),p('P','Spacing of the teeth on the tape (mm)','テープ上の務歯の間隔（mm）',1.5,5,0.1,2.6),p('Lt','Length of a tooth (mm)','務歯の長さ（mm）',2,6,0.5,3),p('b','Height of the bump (mm)','突起の高さ（mm）',0.15,1,0.05,0.35)])])
