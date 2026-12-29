# Addition by hand: random variables together (exec'd by build.py). Labs 1 and 3 are 3D; lab 2 is a scatter of points, so it is flat.
add_expansion('joint-distributions','Random variables together: joint density, covariance and conditional expectation','確率変数を組で考える：同時密度、共分散、条件付き期待値',r"""You know how to describe one uncertain number. Its density is a curve, and the area under the curve between two values is the probability of landing between them. But the interesting questions are usually about two numbers at once. Do tall parents have tall children? If the first bus is late, will the second one be late too?

Two curves cannot answer that. The heights of parents have a curve and the heights of children have a curve, and neither says who belongs to whom. What you need is one object that holds the pairs. For two numbers it is a surface over a plane, called the joint density, and probabilities are volumes under it.

Everything else in this entry is read off that surface. Add it up in one direction and you get back the curve of a single number. Cut it open at a known value and you see what remains uncertain about the other. The average of what remains is the conditional expectation, and it is the best forecast you can make from what you know.

Covariance and correlation are more modest. They boil the whole surface down to one number that says how far the two quantities rise and fall together. That number is useful and easy to misread, so it gets an experiment of its own.

The experiments cut open a hill of probability, build a covariance out of rectangles, and share out the wood of 36 blocks that stand for the rolls of two dice.""",r"""不確かな数が 1 つなら、その表し方はもう知っています。密度は曲線で、2 つの値の間の面積が、その間に入る確率です。けれども、面白い問いの多くは 2 つの数を同時に扱います。背の高い親の子は背が高いのでしょうか。1 本目のバスが遅れたら、2 本目も遅れるのでしょうか。

2 本の曲線ではこれに答えられません。親の身長にも子の身長にも曲線がありますが、どちらも、誰が誰の子かを教えてくれないからです。必要なのは、組をまるごと記録する 1 つのものです。数が 2 つなら、それは平面の上の曲面で、同時密度といいます。確率はその下の体積です。

この項目のほかの内容は、すべてこの曲面から読み取れます。一方の向きに足し合わせると、1 つの数だけの曲線に戻ります。わかった値のところで切り開くと、もう一方の数についてまだ不確かなことが見えます。その平均が条件付き期待値で、知っていることからできる最もよい予想です。

共分散と相関係数は、もっと控えめなものです。曲面全体を 1 つの数にまとめ、2 つの量がどれだけ一緒に増減するかを表します。便利ですが読み違えやすいので、実験を 1 つあてます。

ここでの実験では、確率の山を切り開き、長方形から共分散を組み立て、2 つのサイコロの目を表す 36 本の角材の木を分け合います。""",'applications','The density of one random variable, its mean and variance, and areas as integrals','1 つの確率変数の密度、平均と分散、積分で求める面積','H. Pishro-Nik · Introduction to Probability, Statistics, and Random Processes, chapter 5','https://www.probabilitycourse.com/chapter5/5_1_0_joint_distributions.php',[
L('jd-surface','1. Cutting open a joint density','1. 同時密度を切り開く',
 r"""Two uncertain numbers \(X\) and \(Y\) are described by a surface over the plane. Where the surface is high, pairs \((x,y)\) are likely. The volume under all of it is \(1\), and the volume above a region is the probability that the pair falls there.

Try: Play the sweep for each of the three surfaces and watch the green curve. For the hill, set \(\rho\) to \(0\) and sweep again.

Suppose you learn that \(X=x\). Only the pairs on one line are still possible, so cut the surface along that line. The cut face shows which values of \(Y\) are likely now. Its area is not \(1\), so it is not yet a density. Divide it by its area and it becomes one: the conditional density of \(Y\) given \(x\).

The area you divided by has a meaning too. It is the height of the density of \(X\) at \(x\), drawn on the back wall. It adds up all the ways in which \(X\) can equal \(x\), whatever \(Y\) does. A curve obtained this way is called a marginal density, because in a table it is what you would write in the margin.

If every cut gives the same green curve, then knowing \(X\) tells you nothing about \(Y\). The two are independent, and the surface is simply the product of its two wall curves. In every other case something is learned. The hill moves and narrows the forecast. The slab comes from drawing two random numbers and calling the larger one \(X\). The two humps are two groups of people mixed together.""",
 r"""2 つの不確かな数 \(X\) と \(Y\) は、平面の上の曲面で表されます。曲面が高いところほど、組 \((x,y)\) は起こりやすくなります。曲面の下の全体積は \(1\) で、ある範囲の上の体積が、組がその範囲に入る確率です。

試す：3 つの曲面のそれぞれで切り口を動かし、緑の曲線を見てください。「山」では \(\rho\) を \(0\) にして、もう一度動かしてください。

\(X=x\) だとわかったとします。起こりうる組は 1 本の直線の上だけになるので、その直線に沿って曲面を切ります。切り口は、いま \(Y\) のどの値が起こりやすいかを示しています。面積が \(1\) ではないので、まだ密度ではありません。面積で割ると密度になります。これが、\(x\) を知ったときの \(Y\) の条件付き密度です。

割るのに使った面積にも意味があります。奥の壁に描いた \(X\) の密度の、\(x\) での高さです。\(Y\) が何であっても、\(X\) が \(x\) になる場合をすべて足し合わせたものです。こうして得られる曲線を周辺密度といいます。表なら余白に書き込む数だからです。

どこで切っても緑の曲線が同じなら、\(X\) を知っても \(Y\) については何もわかりません。2 つは独立で、曲面は壁の 2 本の曲線の積になります。そうでなければ、必ず何かがわかります。「山」では予想が動き、幅が狭くなります。「板」は、でたらめな数を 2 つ選び、大きいほうを \(X\) としたものです。「2 つの山」は、2 つの集団が混ざったものです。""",
 [('Probability is volume','確率は体積',r"P\big((X,Y)\in A\big)=\iint_A f(x,y)\,dx\,dy"),
  ('Marginal density','周辺密度',r"f_X(x)=\int f(x,y)\,dy"),
  ('Conditional density','条件付き密度',r"f_{Y\mid X}(y\mid x)=\frac{f(x,y)}{f_X(x)}"),
  ('Independent exactly when','独立である条件',r"f(x,y)=f_X(x)\,f_Y(y)")],
 r"Draw two numbers between \(0\) and \(6\) at random and call the larger one \(X\) and the smaller one \(Y\). Every pair with \(y<x\) is equally likely, and these pairs fill a triangle of area \(18\), so \(f=\tfrac1{18}\) there. Now suppose \(X=4\). The cut runs from \(y=0\) to \(y=4\) and has area \(f_X(4)=\tfrac4{18}\approx0.222\). Dividing gives the constant density \(\tfrac14\), so \(P(Y<1\mid X=4)=\tfrac14\). Without knowing \(X\) the chance is \(1-(\tfrac56)^2=\tfrac{11}{36}\approx0.306\).",
 r"\(0\) から \(6\) までの数をでたらめに 2 つ選び、大きいほうを \(X\)、小さいほうを \(Y\) とします。\(y<x\) となる組はどれも同じ起こりやすさで、面積 \(18\) の三角形をつくるので、そこで \(f=\tfrac1{18}\) です。いま \(X=4\) だとします。切り口は \(y=0\) から \(y=4\) までで、面積は \(f_X(4)=\tfrac4{18}\approx0.222\) です。割ると一定の密度 \(\tfrac14\) になるので、\(P(Y<1\mid X=4)=\tfrac14\) です。\(X\) を知らなければ、確率は \(1-(\tfrac56)^2=\tfrac{11}{36}\approx0.306\) です。",
 r"The height of the surface is not a probability. It is probability per unit area, it can be larger than \(1\), and a single point always has probability \(0\). That is also why “given \(X=x\)” needs care: the event itself has probability \(0\), and the cut stands for the limit of ever thinner strips around \(x\). Finally, the two wall curves do not determine the surface. For the hill they stay the same whatever \(\rho\) is. The hill also goes on beyond the square, but on each axis only about \(0.3\) percent lies outside.",
 r"曲面の高さは確率ではありません。面積あたりの確率なので \(1\) を超えることもあり、1 つの点の確率はいつも \(0\) です。「\(X=x\) のとき」という言い方に注意が要るのもこのためです。そのことが起こる確率は \(0\) なので、切り口は、\(x\) のまわりの細い帯をどんどん狭くした極限を表します。また、壁の 2 本の曲線から曲面は決まりません。「山」では、\(\rho\) が何であっても壁の曲線は同じです。なお「山」は正方形の外にも続いていますが、それぞれの軸で外にあるのは約 \(0.3\) パーセントだけです。",
 'The two wall curves of the hill do not change when you move \\(\\rho\\). What does that tell you?','「山」では \\(\\rho\\) を動かしても壁の 2 本の曲線が変わりません。ここから何がわかりますか？',
 r"Knowing how \(X\) behaves alone and how \(Y\) behaves alone does not tell you how they behave together. The link between them is only in the joint density.",
 r"\(X\) だけのふるまいと \(Y\) だけのふるまいを知っていても、2 つが組としてどうふるまうかはわかりません。2 つの結びつきは、同時密度にしか書かれていないのです。",
 [['shape','Surface','曲面',0,2,1,0,[['hill','山'],['slab: larger and smaller','板：大きい数と小さい数'],['two groups','2 つの山']]],p('x',r'Known value \(x\)',r'わかった値 \(x\)',.2,5.8,.1,3.8),p('r',r'Correlation \(\rho\) of the hill',r'「山」の相関係数 \(\rho\)',-.8,.8,.1,.6)]),
L('jd-rectangles','2. Covariance, one rectangle at a time','2. 長方形で見る共分散',
 r"""Do two quantities go up together? Mark the mean of each one, and the picture splits into four quarters. A point in the upper right or lower left has both values on the same side of their means. A point in one of the other two quarters has them on opposite sides.

Try: Drag the gold point from the upper right to the lower right and watch the covariance. Then switch to the U shape.

Turn this into a number. Each point spans a rectangle with the center of the cloud, with sides \(x-\mu_X\) and \(y-\mu_Y\). Count its area as plus if the two agree and as minus if they do not. The average of these signed areas is the covariance.

An area has units. Measure \(y\) in pounds instead of kilograms and every rectangle grows by \(2.2\), though nothing about the relationship has changed. To get rid of this, divide by the spread of each quantity. The result is the correlation \(\rho\). It has no units and always lies between \(-1\) and \(1\), and it reaches the ends only when all the points lie on one line.

The U shape and the ring show what the number misses. There the plus and minus areas cancel and the correlation is \(0\), yet knowing \(x\) tells you a lot about \(y\). Correlation measures how well a straight line describes the cloud. Independence is a much stronger statement: it says that knowing one number changes nothing at all about the other.""",
 r"""2 つの量は一緒に増えるのでしょうか。それぞれの平均に印をつけると、図は 4 つの部分に分かれます。右上か左下の点では、2 つの値がどちらも平均の同じ側にあります。残りの 2 つの部分の点では、反対側にあります。

試す：金色の点を右上から右下へドラッグし、共分散を見てください。次に「U 字」に切り替えてください。

これを数にします。各点は、点の集まりの中心とのあいだに、辺が \(x-\mu_X\) と \(y-\mu_Y\) の長方形を張ります。2 つが同じ側ならその面積を正、反対側なら負として数えます。この符号つきの面積の平均が共分散です。

面積には単位があります。\(y\) をキログラムのかわりにポンドで測ると、関係は何も変わっていないのに、どの長方形も \(2.2\) 倍になります。これを避けるには、それぞれの量の標準偏差で割ります。結果が相関係数 \(\rho\) です。単位がなく、いつも \(-1\) と \(1\) の間にあり、両端の値になるのは、すべての点が 1 本の直線にのるときだけです。

「U 字」と「輪」は、この数が見落とすものを示しています。正と負の面積が打ち消し合って相関係数は \(0\) ですが、\(x\) を知れば \(y\) について多くのことがわかります。相関係数が測るのは、点の集まりが直線でどれだけよく表せるかです。独立はもっとずっと強い主張で、一方の数を知ってももう一方については何も変わらない、ということです。""",
 [('Covariance','共分散',r"\operatorname{Cov}(X,Y)=E\big[(X-\mu_X)(Y-\mu_Y)\big]"),
  ('A shorter way to compute it','計算しやすい形',r"\operatorname{Cov}(X,Y)=E[XY]-\mu_X\mu_Y"),
  ('Correlation','相関係数',r"\rho=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\,\sigma_Y},\qquad -1\le\rho\le1"),
  ('Changing the units','単位を変える',r"\operatorname{Cov}(aX+b,\,cY+d)=ac\operatorname{Cov}(X,Y)"),
  ('One direction only','一方向だけの関係',r"\text{independent}\;\Rightarrow\;\operatorname{Cov}(X,Y)=0")],
 r"Take the four points \((1,2)\), \((2,1)\), \((3,5)\), \((4,4)\). The means are \(2.5\) and \(3\). The rectangles have signed areas \((-1.5)(-1)=1.5\), \((-0.5)(-2)=1\), \((0.5)(2)=1\) and \((1.5)(1)=1.5\). They add up to \(5\), so the covariance is \(5/4=1.25\). The variances are \(1.25\) and \(2.5\), so \(\rho=1.25/\sqrt{1.25\cdot2.5}\approx0.71\).",
 r"4 つの点 \((1,2)\)、\((2,1)\)、\((3,5)\)、\((4,4)\) をとります。平均は \(2.5\) と \(3\) です。長方形の符号つきの面積は \((-1.5)(-1)=1.5\)、\((-0.5)(-2)=1\)、\((0.5)(2)=1\)、\((1.5)(1)=1.5\) です。合計は \(5\) なので、共分散は \(5/4=1.25\) です。分散は \(1.25\) と \(2.5\) なので、\(\rho=1.25/\sqrt{1.25\cdot2.5}\approx0.71\) です。",
 r"A strong correlation does not say that one quantity causes the other. Ice cream sales and sunburns rise together because both follow the sun. A correlation of zero does not say that there is no relationship, only that there is no straight-line one. And always look at the points: a single one far away can create a correlation or destroy it. When the covariance is estimated from a sample, people often divide by \(n-1\) instead of \(n\).",
 r"相関が強くても、一方がもう一方の原因だとはいえません。アイスクリームの売り上げと日焼けが一緒に増えるのは、どちらも日差しに従うからです。相関係数が \(0\) でも、関係がないとはいえません。直線的な関係がないだけです。そして、必ず点そのものを見てください。遠くの 1 点だけで、相関が生まれることも消えることもあります。標本から共分散を推定するときは、\(n\) のかわりに \(n-1\) で割ることもよくあります。",
 'Let \\(X\\) be \\(-1\\), \\(0\\) or \\(1\\) with equal chances and \\(Y=X^2\\). Are they correlated? Are they independent?','\\(X\\) は \\(-1\\)、\\(0\\)、\\(1\\) を同じ確率でとり、\\(Y=X^2\\) とします。2 つに相関はありますか。独立ですか？',
 r"They are uncorrelated, since \(E[XY]=E[X^3]=0\) and \(E[X]=0\). They are not independent, since \(X\) determines \(Y\) completely.",
 r"\(E[XY]=E[X^3]=0\) で \(E[X]=0\) なので、相関はありません。しかし \(X\) から \(Y\) が完全に決まるので、独立ではありません。",
 [['kind','Points','点の並び',0,2,1,0,[['along a line','直線に沿う'],['U shape','U 字'],['ring','輪']]],p('r',r'Correlation \(\rho\) of the first cloud',r'「直線に沿う」の相関係数 \(\rho\)',-1,1,.05,.7),p('c',r'Stretch \(y\) by',r'\(y\) を引き伸ばす倍率',.5,1.5,.1,1)]),
L('jd-dice','3. Conditional expectation: sharing out the wood','3. 条件付き期待値：木を分け合う',
 r"""Roll two dice and let \(Y\) be the total. On average it is \(7\). But suppose you see that the first die shows \(5\). Now you would forecast \(8.5\). The average of \(Y\) taken only over the rolls that are still possible is the conditional expectation of \(Y\), given what you know.

Try: Play the sharing. The wood first levels out inside each group, then across the whole tray.

There are 36 equally likely rolls, and each one has a block of wood as tall as its value of \(Y\). Being told something about the roll splits the blocks into groups. Averaging inside a group means sharing its wood out until its blocks are level. The level is \(E[Y\mid X=x]\).

Now share again, across all the groups. The final level is the mean of \(Y\), and it could not be anything else, since no wood was added or lost. So you may average in stages, group by group first, and the result is right as long as each group counts with its probability. That is the law of total expectation. It often solves a problem that looks hopeless in one step.

The scatter of the heights also splits in two. Leveling inside the groups removes the variance that is left when you know the group. Leveling the rest removes the variance of the forecasts themselves. Together they make up the whole variance of \(Y\). Good information is information that puts most of it into the second part.""",
 r"""2 つのサイコロを振り、\(Y\) を目の和とします。平均は \(7\) です。では、1 つ目のサイコロが \(5\) だと見えたとします。予想は \(8.5\) に変わるはずです。まだ起こりうる目だけについてとった \(Y\) の平均を、知っていることのもとでの \(Y\) の条件付き期待値といいます。

試す：木を分け合う動きを再生してください。まずそれぞれのグループの中が平らになり、次に盆の全体が平らになります。

同じ確率で起こる目の出方は 36 通りあり、それぞれに、\(Y\) の値と同じ高さの角材が立っています。目について何かを知ると、角材はグループに分かれます。グループの中で平均をとるとは、木を分け合ってグループの角材を同じ高さにすることです。その高さが \(E[Y\mid X=x]\) です。

今度は、すべてのグループの間で分け合います。最後の高さは \(Y\) の平均です。木は増えも減りもしていないので、ほかの値にはなりえません。だから、まずグループごと、次に全体というように段階を分けて平均してもよく、それぞれのグループをその確率の重みで数えれば正しい結果になります。これが全期待値の法則です。一度に解くのは無理そうな問題も、これで解けることがよくあります。

高さの散らばりも 2 つに分かれます。グループの中を平らにすると、グループを知ってもなお残る分散が消えます。残りを平らにすると、予想そのものの分散が消えます。この 2 つを合わせると \(Y\) の分散全体になります。よい情報とは、その大部分を 2 つ目に回せる情報です。""",
 [('Conditional expectation','条件付き期待値',r"E[Y\mid X=x]=\sum_y y\,P(Y=y\mid X=x)"),
  ('With a density','密度の場合',r"E[Y\mid X=x]=\int y\,f_{Y\mid X}(y\mid x)\,dy"),
  ('Averaging in stages','段階を分けた平均',r"E[Y]=\sum_x E[Y\mid X=x]\,P(X=x)"),
  ('The variance in two parts','2 つに分けた分散',r"\begin{aligned}\operatorname{Var}Y={}&E\big[\operatorname{Var}(Y\mid X)\big]\\&{}+\operatorname{Var}\big(E[Y\mid X]\big)\end{aligned}")],
 r"Let \(Y\) be the larger of the two dice and suppose the first one shows \(4\). If the second shows \(1\) to \(4\), the larger is \(4\). Otherwise it is \(5\) or \(6\). So \(E[Y\mid X=4]=\tfrac{4\cdot4+5+6}6=4.5\). The six group means are \(3.5\), \(3.667\), \(4\), \(4.5\), \(5.167\) and \(6\). Their average is \(\tfrac{161}{36}\approx4.472\), the mean of the larger die over all 36 rolls.",
 r"\(Y\) を 2 つの目の大きいほうとし、1 つ目が \(4\) だとします。2 つ目が \(1\) から \(4\) なら大きいほうは \(4\) で、そうでなければ \(5\) か \(6\) です。したがって \(E[Y\mid X=4]=\tfrac{4\cdot4+5+6}6=4.5\) です。6 つのグループの平均は \(3.5\)、\(3.667\)、\(4\)、\(4.5\)、\(5.167\)、\(6\) です。その平均は \(\tfrac{161}{36}\approx4.472\) で、36 通り全体での大きいほうの目の平均と一致します。",
 r"\(E[Y\mid X=x]\) is a number for each \(x\). Written without a value, \(E[Y\mid X]\) is itself a random variable, because it depends on what \(X\) turns out to be. When the groups have different sizes, weight them. With the smaller number known, the group for \(1\) has eleven rolls and the group for \(6\) has only one, and the plain average of the six group means would be wrong. The leveled blocks are a picture of averaging: nobody expects a roll of \(8.5\). It is the best forecast in one exact sense: no other rule based on \(X\) has a smaller mean squared error.",
 r"\(E[Y\mid X=x]\) は、\(x\) ごとに決まる数です。値を書かない \(E[Y\mid X]\) は、\(X\) が何になるかで変わるので、それ自体が確率変数です。グループの大きさが違うときは重みをつけます。小さいほうの目を知る場合、\(1\) のグループには 11 通り、\(6\) のグループには 1 通りしかないので、6 つの平均を単純に平均すると誤りになります。平らにした角材は平均を絵にしたものです。\(8.5\) という目が出ると言っているのではありません。最もよい予想だというのは、\(X\) をもとにしたどの予想よりも 2 乗誤差の平均が小さい、という意味です。",
 'Why does averaging the group means, each with its probability, always give the overall mean?','グループの平均をそれぞれの確率で平均すると、いつも全体の平均になるのはなぜですか？',
 r"A group mean times the probability of the group is the group's share of the full sum. Adding the shares gives back the full sum. In the picture, sharing out wood never changes how much there is.",
 r"グループの平均にグループの確率を掛けると、全体の和のうちそのグループの分になります。それをすべて足せば全体の和に戻ります。図でいえば、木を分け合っても、木の量は変わらないということです。",
 [['y','Value','\\(Y\\) の値',0,2,1,0,[['total','目の和'],['larger die','大きいほうの目'],['product','目の積']]],['g','You are told','知らされること',0,2,1,0,[['first die','1 つ目の目'],['odd or even first die','1 つ目が奇数か偶数か'],['smaller number','小さいほうの目']]],p('x','Which group is gold','金色のグループ',1,6,1,5),p('t','Sharing: 1 inside groups, 2 everywhere','分け合い：1 でグループ内、2 で全体',0,2,.05,0)])])
