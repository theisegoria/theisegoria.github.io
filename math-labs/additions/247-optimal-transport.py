# Addition by hand: optimal transport (exec'd by build.py). All three labs are 3D with graphs beside them.
add_expansion('optimal-transport','Optimal transport: moving mass at least cost','最適輸送：最小の費用で質量を運ぶ',r"""Sand lies in one heap and is wanted in another shape somewhere else. Which grain should go where, so that the total work is as small as possible? Gaspard Monge asked this in 1781, thinking of earthworks, and the question is still at the center of a busy subject.

Monge asked for a map: each grain has one destination. In 1942 Leonid Kantorovich allowed a grain's mass to be split between destinations. The problem then becomes a linear program, which always has a solution, and it comes with a twin problem about prices. When a plan and a set of prices agree, each proves that the other is the best possible.

The least cost is also a way to compare two distributions. With squared distance as the cost, its square root \(W_2\) is a true distance between heaps, and it knows about geometry: shifting a heap a little changes it a little, even when the old and new heaps no longer overlap.

That property has made the subject useful for comparing images, moving colors from one photograph to another, tracking populations of cells and training generative models. The experiments carry a ridge of sand across a table, plan shipments between factories and shops, and divide a town among its bakeries.""",r"""一つの山になった砂を、別の場所で別の形にしたいとします。全体の仕事をできるだけ小さくするには、どの粒をどこへ運べばよいでしょうか。ガスパール・モンジュは1781年に、土木工事を念頭にこの問いを立てました。いまも活発な分野の中心にある問いです。

モンジュが求めたのは写像でした。どの粒にも行き先が一つだけあります。1942年にレオニート・カントロヴィチは、粒の質量をいくつかの行き先に分けることを許しました。すると問題は線形計画になり、必ず解をもちます。さらに、価格についての双子の問題が現れます。計画と価格の値が一致すれば、それぞれが相手の最良であることの証明になります。

最小の費用は、二つの分布を比べる物差しにもなります。費用を距離の2乗にすると、その平方根 \(W_2\) は山と山の間の本当の距離になります。しかも幾何を反映しています。山を少しずらせば距離も少しだけ変わり、これは二つの山が重ならなくなっても成り立ちます。

この性質のおかげで、画像の比較、写真から写真への色の移し替え、細胞集団の追跡、生成モデルの学習などに使われています。ここでの実験では、砂の山を台の上で運び、工場と店の間の輸送を計画し、町をパン屋に割り当てます。""",'applications','Linear programming and its dual, densities and cumulative distributions, distances in the plane','線形計画とその双対、密度と累積分布、平面上の距離','G. Peyré and M. Cuturi · Computational Optimal Transport (2019), free online book','https://arxiv.org/abs/1803.00567',[
L('ot-monge','1. Shifting a ridge of sand','1. 砂の山を移す',
 r"""A ridge of sand is to be moved along a line into a new shape. Suppose that carrying a unit of sand a distance \(r\) costs \(r^p\). Which slice should go where?

Try: Press the button to move the sand, then compare the three plans. Change the exponent \(p\) from 2 to 1 to one half and see which plan becomes the cheapest.

When \(p>1\), long hauls cost more than their share. If two loads crossed, swapping their destinations would replace one long and one short trip by two middling ones, and that is cheaper. So the best plan keeps the order: the sand with a fraction \(u\) of the mass to its left goes to the place with the same fraction to its left. In a formula, \(T=G^{-1}\circ F\).

When \(p=1\), the cost of moving a load to the right is just its new position minus its old one. The total is then the same for every plan that never moves sand backward, and there are many best plans.

When \(p<1\), a long haul is cheaper per meter than a short one. It now pays to leave alone whatever sand the two shapes share and to carry only the surplus, with the longest trip going around the shorter ones.

Slide the time to the middle with the order kept. The heap you see is not a blend of the two heaps but a single ridge on its way: this is the shortest path between them in the distance \(W_2\).""",
 r"""砂の山を、直線に沿って新しい形へ移します。単位量の砂を距離 \(r\) だけ運ぶ費用を \(r^p\) とします。どの切れ端をどこへ運べばよいでしょうか。

試す：ボタンを押して砂を運び、三つの計画を比べてください。指数 \(p\) を2から1、2分の1へと変えて、どの計画が最も安くなるかを見てください。

\(p>1\) のとき、長い運搬は割高です。二つの荷が追い越し合うなら、行き先を入れ替えると、長い運搬と短い運搬が中くらいの運搬二つに変わり、その方が安くなります。したがって最良の計画は順序を保ちます。左側にある砂の割合が \(u\) の砂は、新しい形でも左側の割合が \(u\) の場所へ行きます。式で書くと \(T=G^{-1}\circ F\) です。

\(p=1\) のとき、荷を右へ運ぶ費用は、新しい位置から元の位置を引いたものにすぎません。そのため、砂を後ろへ戻さない計画はどれも合計が同じで、最良の計画がたくさんあります。

\(p<1\) のとき、長い運搬の方が1メートルあたり安くなります。二つの形に共通する砂はそのままにして、余った分だけを運び、最も長い運搬が短い運搬の外側を回るようにするのが得です。

順序を保つ計画で、時刻を中ほどに合わせてください。見えているのは二つの山を混ぜたものではなく、移動の途中にある一つの山です。これが、距離 \(W_2\) で測った二つの山の間の最短の道です。""",
 [('Total cost','総費用',r"\int|T(x)-x|^p\,f(x)\,dx"),
  ('Order-keeping map','順序を保つ写像',r"T=G^{-1}\circ F"),
  ('Distance between heaps','山の間の距離',r"W_2=\Bigl(\int|T(x)-x|^2f\,dx\Bigr)^{1/2}"),
  ('On the way','途中の位置',r"x_t=(1-t)\,x+t\,T(x)")],
 r'Move grains at 0 and 1 to places at 1 and 3. Keeping the order costs \(1^p+2^p\); crossing costs \(3^p+0^p\). For \(p=2\) that is 5 against 9. For \(p=1\) it is 3 against 3. For \(p=\tfrac12\) it is \(2.41\) against \(1.73\): the grain at 1 is already in a good place and should stay.',
 r'位置0と1の粒を、位置1と3へ移します。順序を保つ費用は \(1^p+2^p\)、交差させる費用は \(3^p+0^p\) です。\(p=2\) なら5と9、\(p=1\) なら3と3です。\(p=\tfrac12\) なら \(2.41\) と \(1.73\) で、位置1の粒はすでに良い場所にあるので、動かさない方が得です。',
 r'The rule of keeping the order holds on a line. In the plane there is no order to keep, and for squared distance the best map is instead the gradient of a convex function. The three plans shown are three candidates: for \(p\ge1\) the first is always a best plan, while for \(p<1\) the third is best among these three but its slices are moved whole, so it is only close to the true optimum. The height of the sand is drawn larger than the scale of the rule.',
 r'順序を保つという規則は、直線の上で成り立ちます。平面には保つべき順序がなく、距離の2乗の場合の最良の写像は、凸関数の勾配になります。図の三つの計画は候補の例です。\(p\ge1\) では一つ目がいつも最良です。\(p<1\) では三つの中で三つ目が最も安くなりますが、切れ端を丸ごと運ぶので、本当の最小に近い値です。砂の高さは、定規の目盛りより大きく描いています。',
 'Two heaps of the same shape lie 3 units apart. What is their distance \\(W_2\\), and does it matter whether they overlap?','同じ形の二つの山が3だけ離れています。距離 \\(W_2\\) はいくつですか。山が重なっているかどうかは関係しますか？',
 r'Every grain moves exactly 3 under the order-keeping map, so \(W_2=3\). Overlap does not matter, which is one reason this distance is useful.',
 r'順序を保つ写像では、どの粒もちょうど3だけ動くので \(W_2=3\) です。重なりは関係ありません。この距離が役に立つ理由の一つです。',
 [c('plan','Plan','計画',0,2,1,0,[['Keep the order','順序を保つ'],['Reverse the order','順序を逆にする'],['Leave the shared sand','共通の砂を残す']]),c('pow',r'Cost exponent \(p\)',r'費用の指数 \(p\)',0,2,1,2,[['1/2','1/2'],['1','1'],['2','2']]),p('t','Time','時刻',0,1,0.01,0.4),p('c','Center of the target','目標の中心',4.6,8,0.1,7),p('w','Width of the target','目標の幅',0.9,1.7,0.05,1.2),c('shape','Target','目標の形',0,1,1,0,[['One ridge','一つの山'],['Two ridges','二つの山']])]),
L('ot-plan','2. A plan instead of a map','2. 写像の代わりに計画を',
 r"""Four factories make 30 crates between them and five shops want them. A plan is a table: how many crates go from each factory to each shop. The rows must add up to what the factories make and the columns to what the shops want. The best plan is the cheapest such table.

Try: Drag a factory on the map until the plan suddenly changes. Then raise the randomness \(\varepsilon\) and watch the stacks spread.

All the conditions are linear, so the allowed tables fill a polytope and the cheapest one sits at a corner. A corner uses at most \(4+5-1=8\) of the 20 routes, and with whole numbers of crates no crate is split. This is why a small move of a factory often changes nothing, and then changes several stacks at once.

The proof that a plan is best comes from prices. Suppose a carrier charges \(u_i\) to collect a crate at factory \(i\) and \(v_j\) to deliver one to shop \(j\), never asking more than the road itself costs: \(u_i+v_j\le c_{ij}\). The carrier's total can never exceed the cost of any plan. When the two totals agree, both are best, and crates travel only where \(u_i+v_j=c_{ij}\).

Adding a small reward for randomness changes the problem to one that is easy to solve on a large scale. The solution has the form \(a_i\,e^{-c_{ij}/\varepsilon}\,b_j\), and the factors come from fixing the rows and the columns in turn, over and over. That is Sinkhorn's method.""",
 r"""四つの工場が合わせて30箱を作り、五つの店がそれを求めています。計画とは一つの表で、どの工場からどの店へ何箱送るかを並べたものです。行の和は工場の生産量に、列の和は店の注文に合わなければなりません。最良の計画は、そのような表のうち最も安いものです。

試す：地図の上で工場をドラッグし、計画が急に変わるところを探してください。次に、でたらめさ \(\varepsilon\) を上げて、箱の山が広がる様子を見てください。

条件はすべて1次式なので、許される表の全体は多面体になり、最も安い表はその頂点にあります。頂点で使う道は20本のうち多くても \(4+5-1=8\) 本で、箱の数が整数なら箱を分ける必要はありません。工場を少し動かしても何も変わらず、あるところでいくつもの山が同時に変わるのは、このためです。

計画が最良であることは、価格で証明できます。運送業者が、工場 \(i\) での引き取りに1箱 \(u_i\)、店 \(j\) への配達に \(v_j\) を請求し、合わせて道の費用より多くは求めないとします。つまり \(u_i+v_j\le c_{ij}\) です。業者の合計は、どの計画の費用も超えません。二つの合計が一致すれば、どちらも最良で、箱が通るのは \(u_i+v_j=c_{ij}\) の道だけです。

でたらめさに小さな報酬を付けると、大きな規模でも解きやすい問題に変わります。解は \(a_i\,e^{-c_{ij}/\varepsilon}\,b_j\) の形をしていて、係数は、行を合わせ、列を合わせる操作を交互に繰り返して求めます。これがシンクホーンの方法です。""",
 [('Cost of a plan','計画の費用',r"\min_{\pi\ge0}\ \sum_{i,j}c_{ij}\,\pi_{ij}"),
  ('Rows and columns','行と列',r"\sum_j\pi_{ij}=a_i,\quad\sum_i\pi_{ij}=b_j"),
  ('Prices','価格',r"\begin{aligned}&\max\ \sum_ia_iu_i+\sum_jb_jv_j\\&\text{with}\ u_i+v_j\le c_{ij}\end{aligned}"),
  ('With randomness','でたらめさを加えた解',r"\pi_{ij}=e^{(u_i+v_j-c_{ij})/\varepsilon}")],
 r'Two factories with 3 and 2 crates serve two shops that want 4 and 1. The costs are \(1,4\) from the first factory and \(2,3\) from the second. Sending \(x\) crates from the first factory to the first shop costs \(x+4(3-x)+2(4-x)+3(x-2)=14-2x\), so \(x=3\) is best and the cost is 8. The prices \(u=(0,1)\), \(v=(1,2)\) give \(0+2+4+2=8\), which proves it.',
 r'3箱と2箱を作る二つの工場が、4箱と1箱を求める二つの店に送ります。費用は、1番目の工場から \(1,4\)、2番目の工場から \(2,3\) です。1番目の工場から1番目の店へ \(x\) 箱送ると、費用は \(x+4(3-x)+2(4-x)+3(x-2)=14-2x\) なので、\(x=3\) が最良で費用は8です。価格 \(u=(0,1)\)、\(v=(1,2)\) では \(0+2+4+2=8\) となり、これが証明になります。',
 r'The cost of a crate here is the straight-line distance on the map, in map units. Prices are not unique: adding a constant to every \(u_i\) and taking it from every \(v_j\) changes nothing. For \(\varepsilon>0\) the plan in the figure is the solution of a slightly different problem, not an approximation in the sense of rounding, and \(\varepsilon\) is measured in the same units as the cost.',
 r'ここでの1箱の費用は、地図の上の直線距離です。価格は一通りに決まりません。すべての \(u_i\) に同じ数を足し、すべての \(v_j\) から引いても何も変わりません。\(\varepsilon>0\) のときの図の計画は、丸め誤差のある近似ではなく、少し違う問題の正しい解です。\(\varepsilon\) の単位は費用と同じです。',
 'A plan costs 40 and somebody finds allowed prices with total 40. What do you know?','ある計画の費用は40で、条件を満たす価格の合計も40だとわかりました。何が言えますか？',
 r'Both are optimal. Allowed prices never total more than the cost of any plan, so no plan can cost less than 40, and no prices can reach more than 40.',
 r'どちらも最適です。条件を満たす価格の合計は、どの計画の費用も超えません。したがって、40より安い計画はなく、合計が40を超える価格もありません。',
 [p('eps',r'Randomness \(\varepsilon\)',r'でたらめさ \(\varepsilon\)',0,5,0.1,0),c('tiles','Tiles show','タイルの色',0,1,1,0,[['Cost of the road','道の費用'],['Cost beyond the prices','価格を超える費用']])]),
L('ot-semidiscrete','3. Which bakery serves which street','3. どのパン屋がどの通りを受け持つか',
 r"""A town is spread over the plane and four bakeries stand in it. If everybody goes to the nearest one, the bakery in the crowded center runs out while another has bread left over. Each bakery can serve a fixed share of the town. How should the streets be divided so that people walk as little as possible?

Try: Set the rounds to 0 to see the nearest-bakery map, then let the prices adjust. Drag a bakery to the edge of the town and do it again.

It would be hopeless to try all ways of dividing the town, but four numbers are enough. Give each bakery \(j\) a price \(p_j\) and let everybody choose the bakery with the smallest sum of walking cost and price. A bakery with a queue raises its price, one with empty shelves lowers it. When every oven is exactly full, the division is the best possible.

The reason is the same as in the last experiment. Each person already pays the smallest total, and the prices paid to a full bakery add up to the same amount in every plan that fills it. So no other plan can save any walking.

With squared distance the borders are straight lines, at right angles to the line between two bakeries, and a change of price slides them without turning them. With plain distance they are arcs of hyperbolas. The same construction shapes foams of cells with given areas and spreads sample points evenly over a picture.""",
 r"""平面に広がった町に、パン屋が四つあります。全員がいちばん近い店へ行くと、混み合った中心の店では売り切れ、別の店ではパンが余ります。各店が受け持てる割合は決まっています。人々の歩く費用をできるだけ小さくするには、町をどう分ければよいでしょうか。

試す：回数を0にすると、最も近い店で分けた地図になります。そこから値段を動かしてください。パン屋を町の端へドラッグして、もう一度試してください。

町の分け方をすべて試すことはできませんが、四つの数だけで足ります。店 \(j\) に値段 \(p_j\) を付け、誰もが、歩く費用と値段の和が最も小さい店を選ぶことにします。行列のできた店は値段を上げ、売れ残りのある店は下げます。どの店もちょうど定員になったとき、その分け方が最良です。

理由は前の実験と同じです。誰もがすでに最小の合計を払っています。また、定員になった店に払われる値段の合計は、定員を満たすどの計画でも同じです。したがって、ほかの計画で歩く費用を減らすことはできません。

距離の2乗を使うと、境界は二つの店を結ぶ線に垂直な直線になり、値段を変えると、向きを変えずに平行に動きます。ふつうの距離では、境界は双曲線の一部になります。同じ作り方は、決まった面積の細胞が集まった泡の形を求めたり、絵の上に標本点をむらなく置いたりするのにも使われています。""",
 [('Choice of bakery','店の選び方',r"\min_j\ \bigl(c(x,y_j)+p_j\bigr)"),
  ('Full ovens','定員の条件',r"\int_{\text{cell }j}\rho(x)\,dx=b_j"),
  ('What the prices prove','値段が示す下限',r"\begin{aligned}&\int\min_j(c(x,y_j)+p_j)\,\rho\,dx\\&\quad{}-\sum_jb_jp_j\ \le\ \text{any plan}\end{aligned}"),
  ('Straight border','直線の境界',r"\begin{aligned}&2x\cdot(y_k-y_j)\\&\quad=|y_k|^2-|y_j|^2+p_k-p_j\end{aligned}")],
 r'Two bakeries stand at 0 and 1 on a street of length 1 with people spread evenly, and the cost is squared distance. With equal prices the border is at \(\tfrac12\). If the first may serve only a quarter of the street, the border must be at \(\tfrac14\): there \(\tfrac1{16}+p_1=\tfrac9{16}+p_2\), so \(p_1-p_2=\tfrac12\).',
 r'長さ1の通りに人が一様に住み、0と1の位置にパン屋があります。費用は距離の2乗です。値段が同じなら境界は \(\tfrac12\) です。1番目の店が通りの4分の1しか受け持てないなら、境界は \(\tfrac14\) でなければなりません。そこで \(\tfrac1{16}+p_1=\tfrac9{16}+p_2\) となるので、\(p_1-p_2=\tfrac12\) です。',
 r'The town is a grid of 1936 blocks and each block goes to one bakery whole, so the shares match the capacities to a fraction of a percent rather than exactly. The prices are a device for finding the best division, in units of walking cost; only their differences matter, and the lowest is shown as 0. The buildings stand for the number of people and are not to scale.',
 r'町は1936の街区からなる格子で、どの街区も丸ごと一つの店に割り当てます。そのため、割合は定員とぴったりではなく、1パーセント未満のずれで一致します。値段は最良の分け方を見つけるための道具で、単位は歩く費用と同じです。意味があるのは差だけなので、最も低いものを0としています。建物の高さは人の数を表し、縮尺どおりではありません。',
 'One bakery raises its price while the others keep theirs. What happens to its cell?','一つの店だけが値段を上げ、ほかの店は変えません。その店の受け持つ範囲はどうなりますか？',
 r'It can only shrink. For each person the sum for that bakery has gone up and the others are unchanged, so nobody switches to it and those near the border leave.',
 r'小さくなるだけです。どの人にとっても、その店の合計だけが上がり、ほかは変わりません。したがって、新しく来る人はいなくなり、境界の近くの人は離れていきます。',
 [p('rounds','Rounds of price changes','値段を変えた回数',0,6,1,6),p('cap','What bakery 1 can bake (% of the town)','店1が焼ける量（町の%）',5,50,1,25),c('dist','Cost of walking','歩く費用',0,1,1,0,[['Squared distance','距離の2乗'],['Distance','距離']])])])
