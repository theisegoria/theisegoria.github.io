# Addition by hand: cubic surfaces (exec'd by build.py). All three labs are 3D.
add_expansion('cubic-surfaces','Twenty-seven lines on a cubic surface','三次曲面の27本の直線',r"""A curved surface usually contains no straight line at all. A plane is full of them, and so are some surfaces of degree two, such as the hyperboloid of a cooling tower. Degree three is the borderline. In 1849 Arthur Cayley and George Salmon discovered that every smooth surface given by an equation of degree three contains straight lines, and always the same number of them: twenty-seven.

The count needs two conventions, and both are worth making. Coordinates may be complex numbers, and points at infinity belong to space. With only real numbers a smooth cubic surface shows \(3\), \(7\), \(15\) or \(27\) lines. In 1871 Alfred Clebsch found a surface on which all \(27\) are real, and plaster models of it soon stood in mathematics departments all over the world.

The lines are not scattered at random. Each meets exactly ten others. They lie by threes in \(45\) planes, and they can be named so that a short rule tells which pairs meet. The rule is the same for every smooth cubic surface, and the ways of renaming the lines that respect it form a group of order \(51840\), the symmetry group of the root system \(E_6\).

Counting solutions without finding them is the business of enumerative geometry. How many lines meet four given lines? How many conics touch five given ones? The answers are fixed numbers as long as complex solutions are counted. When the givens move, real solutions can merge in pairs and turn complex, but the total stays.

The experiments begin with the simplest such question, about four lines. Then they turn a plane round a line of Clebsch's surface to find the ten lines that cross it, and build a cubic surface, with all its lines, from six points of the plane.""",r"""曲がった曲面には、ふつう直線は 1 本も含まれません。平面は直線だらけですし、冷却塔の形の双曲面のような 2 次曲面にも直線がたくさんあります。3 次はその境目です。1849 年にアーサー・ケイリーとジョージ・サーモンは、3 次の方程式で表される滑らかな曲面には必ず直線が含まれ、しかもその本数がいつも同じ 27 本であることを発見しました。

この数え方には 2 つの約束が必要で、どちらも結ぶ価値のある約束です。座標には複素数を許し、無限遠の点も空間に含めます。実数だけで見ると、滑らかな 3 次曲面に見える直線は \(3\)、\(7\)、\(15\)、\(27\) 本のどれかです。1871 年にアルフレッド・クレプシュが、\(27\) 本すべてが実数の直線である曲面を見つけました。その石膏模型は、まもなく世界中の数学教室に置かれるようになりました。

直線はでたらめに散らばっているのではありません。どの 1 本も、ほかのちょうど 10 本と交わります。3 本ずつが \(45\) 枚の平面に載っています。どの 2 本が交わるかを短い規則で言えるように、名前をつけることもできます。規則はどの滑らかな 3 次曲面でも同じで、それを保つ名前のつけ替えは位数 \(51840\) の群を作ります。これはルート系 \(E_6\) の対称性の群です。

解を求めずに個数を数えるのが、数え上げ幾何学の仕事です。与えられた 4 本の直線すべてに出会う直線は何本あるでしょうか。与えられた 5 つの 2 次曲線すべてに接する 2 次曲線はいくつあるでしょうか。複素数の解まで数えれば、答えは決まった数になります。与えられた図形を動かすと、実数の解が 2 つずつ重なって複素数に変わることはありますが、合計は変わりません。

ここでの実験は、4 本の直線についての最も簡単な問いから始めます。次にクレプシュ曲面の直線のまわりに平面を回し、それと交わる 10 本を見つけます。最後に、平面の 6 点から 3 次曲面とそのすべての直線を作ります。""",'geometry','Homogeneous coordinates and points at infinity; conics and quadric surfaces; polynomial equations in several variables; determinants','同次座標と無限遠点、2 次曲線と 2 次曲面、多変数の多項式の方程式、行列式','J. Baez · 27 lines on a cubic surface (AMS Visual Insight)','https://blogs.ams.org/visualinsight/2016/02/15/27-lines-on-a-cubic-surface/',[
L('cs-four-lines','1. How many lines meet four lines?','1. 4 本の直線に出会う直線は何本？',
 r"""Take three straight rods, no two of them in one plane, and look for a line that touches all three. There are infinitely many. Through each point of the first rod runs exactly one, and as the point moves along the rod the lines sweep out a curved surface.

Try: Drag the ends of the gold rod until the two orange lines merge and vanish.

To find the line through a point \(p\) of the first rod, take the plane containing \(p\) and the second rod. The third rod pierces it at one point, and the line from \(p\) to that point meets all three. The surface formed by these lines has an equation of degree two. With the rods placed as in the figure it is a hyperboloid of one sheet, \(x^2+y^2=a^2+mz^2\), and it carries two families of straight lines: the threads, and a second family to which the three rods themselves belong.

Now add a fourth rod. A line that touches all four must be one of the threads, and it must reach the fourth rod where that rod meets the surface. Put the equation of the rod into the equation of the surface and a quadratic equation in one unknown is left. So the answer is two.

A quadratic can have two real roots, one double root, or two complex ones. In the first case both orange lines are visible. In the second the rod is tangent to the surface. In the third you see none, although over the complex numbers there are still two. The map on the right shows how the plane of possible positions divides. This is Schubert's way of counting: the number belongs to the problem, not to the particular rods.""",
 r"""どの 2 本も同じ平面にない 3 本のまっすぐな棒をとり、3 本すべてに触れる直線を探します。無数にあります。1 本目の棒の各点を通るものがちょうど 1 本ずつあり、点が棒に沿って動くと、直線は曲面を描きます。

試す：金色の棒の端をドラッグして、2 本のオレンジの直線が重なって消えるところを探してください。

1 本目の棒の点 \(p\) を通る直線を見つけるには、\(p\) と 2 本目の棒を含む平面をとります。3 本目の棒はこの平面を 1 点で貫き、\(p\) とその点を結ぶ直線が 3 本すべてに出会います。これらの直線が作る曲面は 2 次の方程式をもちます。図のように棒を置くと、一葉双曲面 \(x^2+y^2=a^2+mz^2\) になります。この曲面には直線の族が 2 つあります。一方が糸で、3 本の棒自身はもう一方の族に属します。

ここに 4 本目の棒を加えます。4 本すべてに触れる直線は糸の 1 本でなければならず、しかも 4 本目の棒が曲面と出会う点を通らなければなりません。棒の式を曲面の式に代入すると、1 つの未知数についての 2 次方程式が残ります。だから答えは 2 です。

2 次方程式の根は、2 つの実数、1 つの重根、2 つの複素数のどれかです。第 1 の場合は 2 本のオレンジの直線が見えます。第 2 の場合は棒が曲面に接しています。第 3 の場合は 1 本も見えませんが、複素数の範囲ではやはり 2 本あります。右の地図は、棒の置き方の全体がどう分かれるかを示しています。これがシューベルトの数え方です。数は問題そのものに属していて、個々の棒の置き方にはよりません。""",
 [('The surface of threads','糸の作る曲面',r"x^2+y^2=a^2+m\,z^2"),
  ('The fourth rod','4 本目の棒',r"(x,y)=c+d\,z"),
  ('Where they meet','出会う点',r"\begin{aligned}&(|d|^2-m)\,z^2+2(c\cdot d)\,z\\&\quad{}+|c|^2-a^2=0\end{aligned}"),
  ('Discriminant','判別式',r"\begin{aligned}\tfrac14\Delta&=(c\cdot d)^2\\&\quad{}-(|d|^2-m)(|c|^2-a^2)\end{aligned}")],
 r"Let the fourth rod be vertical, at distance \(\ell\) from the axis. Then \(d=0\) and the equation is \(mz^2=\ell^2-a^2\). For \(\ell>a\) there are two solutions, at the heights \(\pm\sqrt{(\ell^2-a^2)/m}\). For \(\ell=a\) the rod touches the waist of the surface, and for \(\ell<a\) it runs down the middle and the solutions are imaginary.",
 r"4 本目の棒が軸から距離 \(\ell\) のところに垂直に立っているとします。\(d=0\) なので方程式は \(mz^2=\ell^2-a^2\) です。\(\ell>a\) なら解は 2 つで、高さは \(\pm\sqrt{(\ell^2-a^2)/m}\) です。\(\ell=a\) なら棒は曲面のくびれに触れ、\(\ell<a\) なら内側を通って解は虚数になります。",
 r"The answer two is for lines in general position. If the fourth rod lies in the surface, belonging to the same family as the first three, infinitely many lines meet all four. If two of the rods lie in one plane, the surface breaks into two planes, though the count is still two. A solution may also lie far outside the frame, or at infinity.",
 r"2 という答えは、一般の位置にある直線についてのものです。4 本目の棒が最初の 3 本と同じ族の直線として曲面に載っていれば、4 本すべてに出会う直線は無数にあります。2 本の棒が同じ平面にあれば曲面は 2 枚の平面に分かれますが、答えはやはり 2 です。解が枠のずっと外や無限遠にあることもあります。",
 'Why must a line that meets four rods lie in the surface made by the first three?','4 本の棒に出会う直線が、最初の 3 本の作る曲面に含まれるのはなぜですか？',
 r"It meets the first three, and the surface is by construction the union of all lines that do.",
 r"その直線は最初の 3 本に出会います。そして曲面は、作り方から、3 本に出会う直線をすべて集めたものだからです。",
 [p('waist',r'Waist of the surface \(a\)',r'曲面のくびれの半径 \(a\)',.4,1.1,.05,.7),p('x1',r'Top end, \(x\)',r'上端の \(x\)',-1.9,1.9,.01,1.75),p('y1',r'Top end, \(y\)',r'上端の \(y\)',-1.9,1.9,.01,-.55),p('x2',r'Bottom end, \(x\)',r'下端の \(x\)',-1.9,1.9,.01,-1.6),p('y2',r'Bottom end, \(y\)',r'下端の \(y\)',-1.9,1.9,.01,.95)]),
L('cs-clebsch','2. All 27 lines at once','2. 27 本の直線を一度に',
 r"""This is Clebsch's diagonal surface, \(x_0^3+x_1^3+x_2^3+x_3^3+x_4^3=0\) with \(x_0+\cdots+x_4=0\). It is unchanged by all \(120\) permutations of the five coordinates, and all of its \(27\) lines are real. The view is chosen so that none of them is at infinity.

Try: Turn the plane about the gold line. Five times in half a turn, the curve it cuts becomes a pair of lines.

A plane meets a surface of degree three in a curve of degree three. If the plane contains a line of the surface, the line is part of that curve, and a conic is left over: an ellipse, a parabola or a hyperbola. As the plane turns, the conic changes, and now and then it falls apart into two straight lines. Those lines lie on the surface too, and in one plane with the first.

How often does it happen? A conic falls apart when the determinant of its \(3\times3\) matrix is zero. If the plane is described by two homogeneous numbers, the entries of the matrix have degrees \(1\), \(1\), \(1\), \(2\), \(2\) and \(3\), and the determinant has degree five. So there are five such planes, five pairs, and ten lines that meet the chosen one. Any line that meets it is found this way, because two crossing lines span a plane.

From ten one gets to twenty-seven. Take a plane with three lines of the surface. Every other line crosses this plane in one point, which lies on the surface and so on one of the three. Each of the three meets ten lines, two of them in the plane and eight outside. That makes \(3+3\cdot8=27\).

Seven of the ten points where three lines cross at once can be seen by switching them on. The other three are at infinity: there, three lines of the figure are parallel.""",
 r"""これはクレプシュの対角曲面で、\(x_0+\cdots+x_4=0\) のもとで \(x_0^3+x_1^3+x_2^3+x_3^3+x_4^3=0\) と表されます。5 つの座標の \(120\) 通りの入れ替えのどれでも変わらず、\(27\) 本の直線はすべて実数の直線です。どの直線も無限遠に行かないような見方を選んでいます。

試す：金色の直線のまわりに平面を回してください。半回転のあいだに 5 回、切り口の曲線が 2 本の直線になります。

平面と 3 次曲面の交わりは 3 次の曲線です。平面が曲面上の直線を含んでいれば、その直線は交わりの一部で、残りは 2 次曲線、つまり楕円か放物線か双曲線です。平面を回すと 2 次曲線は変化し、ときどき 2 本の直線に分かれます。その 2 本も曲面の上にあり、最初の直線と同じ平面に載っています。

それは何回起こるでしょうか。2 次曲線が分かれるのは、\(3\times3\) 行列の行列式が 0 になるときです。平面を 2 つの同次な数で表すと、行列の成分の次数は \(1\)、\(1\)、\(1\)、\(2\)、\(2\)、\(3\) で、行列式の次数は 5 です。したがって、このような平面は 5 枚、直線は 5 組で、選んだ直線と交わるものは 10 本です。交わる 2 本の直線は平面を定めるので、交わる直線はすべてこうして見つかります。

10 から 27 が出てきます。曲面の直線を 3 本含む平面を 1 枚とります。ほかの直線はどれもこの平面と 1 点で交わり、その点は曲面の上、したがって 3 本のどれかの上にあります。3 本のそれぞれは 10 本と交わり、そのうち 2 本は平面の中、8 本は外にあります。合わせて \(3+3\cdot8=27\) です。

3 本の直線が 1 点に集まる点は 10 個あり、表示を切り替えるとそのうち 7 個が見えます。残りの 3 個は無限遠にあり、そこに集まる 3 本は図の中では平行です。""",
 [('Clebsch surface','クレプシュ曲面',r"\begin{aligned}&\sum_{i=0}^4x_i^3=0\\&\sum_{i=0}^4x_i=0\end{aligned}"),
  ('Section by a plane through a line','直線を通る平面での切り口',r"F(s,t)=t\cdot q(s,t)"),
  ('The conic falls apart when','2 次曲線が分かれる条件',r"\det q_{(\lambda:\mu)}=0,\quad\deg=5"),
  ('The count','数え上げ',r"3+3\,(10-2)=27")],
 r"The line \(x_0+x_1=0\), \(x_2+x_3=0\), \(x_4=0\) lies on the surface: the cubes cancel in pairs. There are \(15\) ways to choose the lone coordinate and pair up the other four, which gives \(15\) of the lines. The other \(12\) involve the golden ratio \(\tfrac12(1+\sqrt5)\) and form what is called a double six.",
 r"直線 \(x_0+x_1=0\)、\(x_2+x_3=0\)、\(x_4=0\) は、3 乗が 2 つずつ打ち消し合うので曲面の上にあります。1 つだけ残す座標を選び、ほかの 4 つを 2 組に分ける方法は \(15\) 通りあり、これで \(15\) 本が得られます。残りの \(12\) 本には黄金比 \(\tfrac12(1+\sqrt5)\) が現れ、二重六線と呼ばれる形を作ります。",
 r"The wall is drawn with a small thickness; the surface itself has none, and the rods are thicker than lines. The surface is infinite, and the ball only shows its central part, so two lines may meet outside the picture. The argument for five planes uses that the surface is smooth, which guarantees that the five are different and that no conic becomes a double line.",
 r"曲面には厚みがありませんが、薄い壁として描いています。棒も本物の直線より太くしています。曲面は無限に広がっていて、球は中央の部分だけを切り取っているので、図の外で交わる直線もあります。平面が 5 枚あるという議論は、曲面が滑らかであることを使っています。5 枚がすべて異なり、2 次曲線が二重の直線にならないことは、そこから保証されます。",
 'How many planes contain three lines of a smooth cubic surface?','滑らかな 3 次曲面の直線を 3 本含む平面は何枚ありますか？',
 r"Each of the \(27\) lines lies in \(5\) of them and each plane contains \(3\) lines, so there are \(27\cdot5/3=45\).",
 r"\(27\) 本のそれぞれが \(5\) 枚に含まれ、各平面は \(3\) 本を含むので、\(27\cdot5/3=45\) 枚です。",
 [p('line',r'Chosen line',r'選ぶ直線',1,27,1,13),p('angle',r'Angle of the plane (°)',r'平面の角度（°）',0,180,.5,122),['show','Show','表示',0,2,1,1,[['ten lines','10 本だけ'],['all 27','27 本すべて'],['triple points','三重点も表示']]]]),
L('cs-configuration','3. Six points and a pattern of 27','3. 6 つの点と 27 のパターン',
 r"""Mark six points in a plane, no three on a line and not all on one conic. Everything about a cubic surface is already there. The six points, the \(15\) lines through pairs of them and the \(6\) conics through five of them make \(6+15+6=27\).

Try: Choose names in the table to see what they are in the plane and on the surface. Then drag a point onto a line through two others.

The bridge is made of cubic curves. A cubic in the plane has \(10\) coefficients, and passing through six points costs \(6\), so a space of dimension \(4\) is left. Use a basis of it as four homogeneous coordinates. They send the plane to a surface in space, and this surface has degree three, because two cubics through the six points meet in \(9-6=3\) further points.

What becomes a line? A line in the plane meets a cubic in \(3\) points. If it passes through two of the six, only one intersection is free, so its image has degree one: a straight line, \(F_{ij}\). A conic meets a cubic in \(6\) points. If five are fixed, one is free, and the image is again a line, \(G_j\). At the marked points themselves all four coordinates vanish, so a point \(p_i\) has no image of its own. What the map sees instead is the direction in which \(p_i\) is approached, and the directions fill a line, \(E_i\). The point is said to be blown up.

Which lines meet is read off in the plane. Two curves that cross at an unmarked point have images that cross. So \(E_i\) meets \(F_{ij}\), \(F_{ij}\) meets \(F_{kl}\) when the four numbers are different, and \(G_j\) misses \(E_j\) but meets the other five.

Move a point until three are in line, or all six on a conic, and that curve has no free intersection left. It shrinks to a point, and the surface gets a sharp cone point there.""",
 r"""平面に 6 つの点を打ちます。どの 3 点も一直線上になく、6 点が 1 つの 2 次曲線に載ることもないとします。3 次曲面のすべてはもうここにあります。6 つの点、2 点を通る \(15\) 本の直線、5 点を通る \(6\) 本の 2 次曲線で、\(6+15+6=27\) です。

試す：表の名札を選んで、それが平面と曲面の上で何にあたるかを見てください。次に、1 つの点をほかの 2 点を結ぶ直線の上へドラッグしてください。

橋渡しをするのは 3 次曲線です。平面の 3 次式には係数が \(10\) 個あり、6 点を通るという条件で \(6\) 個分が減るので、\(4\) 次元の空間が残ります。その基底を 4 つの同次座標として使うと、平面が空間の中の曲面に移ります。この曲面の次数は 3 です。6 点を通る 2 つの 3 次曲線は、ほかに \(9-6=3\) 点で交わるからです。

直線になるのは何でしょうか。平面の直線は 3 次曲線と \(3\) 点で交わります。6 点のうち 2 点を通っていれば、自由な交点は 1 つだけなので、像の次数は 1、つまり直線 \(F_{ij}\) です。2 次曲線は 3 次曲線と \(6\) 点で交わります。5 点が決まっていれば自由なのは 1 点で、像はやはり直線 \(G_j\) です。印をつけた点そのものでは 4 つの座標がすべて 0 になるので、\(p_i\) には像がありません。代わりに写像が見るのは \(p_i\) に近づく方向で、その方向の全体が直線 \(E_i\) を埋めます。これを、点をブローアップするといいます。

どの直線どうしが交わるかは平面で読み取れます。印のない点で交わる 2 つの曲線は、像も交わります。したがって \(E_i\) は \(F_{ij}\) と交わり、\(F_{ij}\) と \(F_{kl}\) は 4 つの番号が異なるときに交わり、\(G_j\) は \(E_j\) とは交わらず残りの 5 本と交わります。

点を動かして 3 点が一直線に並ぶか、6 点が 1 つの 2 次曲線に載ると、その曲線には自由な交点が残りません。曲線は 1 点に縮み、曲面はそこに鋭い錐点をもちます。""",
 [('Cubics through six points','6 点を通る 3 次式',r"10-6=4"),
  ('Degree of the surface','曲面の次数',r"3\cdot3-6=3"),
  ('Degree of an image','像の次数',r"\begin{aligned}F_{ij}&:\ 3\cdot1-2=1\\G_j&:\ 3\cdot2-5=1\end{aligned}"),
  ('Which lines meet','交わる組',r"\begin{aligned}&E_i\cdot G_j=1\quad(i\ne j)\\&E_i\cdot F_{ij}=G_i\cdot F_{ij}=1\\&F_{ij}\cdot F_{kl}=1\\&\quad(\{i,j\}\cap\{k,l\}=\varnothing)\end{aligned}")],
 r"Which lines meet \(F_{12}\)? The points \(E_1\) and \(E_2\), the conics \(G_1\) and \(G_2\), and the lines \(F_{34},F_{35},F_{36},F_{45},F_{46},F_{56}\): together \(2+2+6=10\), as in experiment 2. The conic \(G_3\) also passes through \(p_1\) and \(p_2\), but a line and a conic share only two points, and both of these are blown up, so \(F_{12}\) and \(G_3\) do not meet.",
 r"\(F_{12}\) と交わるのはどれでしょうか。点の \(E_1\) と \(E_2\)、2 次曲線の \(G_1\) と \(G_2\)、直線の \(F_{34},F_{35},F_{36},F_{45},F_{46},F_{56}\) で、合わせて \(2+2+6=10\) 本です。実験 2 と一致します。2 次曲線 \(G_3\) も \(p_1\) と \(p_2\) を通りますが、直線と 2 次曲線の交点は 2 つだけで、どちらもブローアップされているので、\(F_{12}\) と \(G_3\) は交わりません。",
 r"The shape of the surface in space depends on the basis chosen for the four coordinates. Another basis gives a projectively equivalent surface with the same pattern of lines. Here the basis is carried along continuously as the points move, and lines may leave the ball or pass through infinity. Smooth real cubic surfaces with fewer than \(27\) real lines do not come from six real points: for them, some of the points are pairs of complex conjugates, or no such description exists over the real numbers.",
 r"空間の中での曲面の形は、4 つの座標に選ぶ基底によります。別の基底を選ぶと、射影的に同値で、直線のパターンが同じ曲面が得られます。ここでは点の動きに合わせて基底を連続的に動かしています。直線が球の外へ出たり、無限遠を通ったりすることもあります。実数の直線が \(27\) 本より少ない滑らかな実 3 次曲面は、6 つの実数の点からは得られません。その場合は、点のいくつかが複素共役の組になるか、実数の範囲ではこのような表し方がありません。",
 r'Do \(E_1\) and \(E_2\) meet?',r'\(E_1\) と \(E_2\) は交わりますか？',
 r"No. They come from two different points of the plane, so nothing near one is near the other. The six lines \(E_1,\dots,E_6\) are pairwise skew, and so are \(G_1,\dots,G_6\).",
 r"いいえ。平面の異なる 2 点から生じたもので、一方の近くにあるものが他方の近くにあることはありません。6 本の直線 \(E_1,\dots,E_6\) はどの 2 本もねじれの位置にあり、\(G_1,\dots,G_6\) も同様です。",
 [['conf','Six points','6 つの点',0,3,1,0,[['pentagon and center','正五角形と中心'],['general','一般の位置'],['three in line','3 点が一直線'],['six on a conic','2 次曲線上の 6 点']]],p('line',r'Chosen line (\(E\): 1–6, \(G\): 7–12, \(F\): 13–27)',r'選ぶ直線（\(E\)：1–6、\(G\)：7–12、\(F\)：13–27）',1,27,1,13)])])
