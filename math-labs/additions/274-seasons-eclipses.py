# Addition by hand: seasons, phases and eclipses (exec'd by build.py). All three labs are 3D.
add_expansion('seasons-eclipses','Earth, Moon and Sun: seasons, phases and eclipses','地球と月と太陽：季節、満ち欠け、食',r"""Three round bodies and one lamp explain a surprising amount of daily life: why July is cold in Melbourne and hot in Tokyo, why the Moon is sometimes a sickle, and why the Sun now and then goes dark at noon for a few minutes.

Nothing here needs forces. It is all geometry: which way an axis points, which half of a ball is lit, and whether three points stand in line. The same reasoning let people predict eclipses more than two thousand years ago, long before anyone knew what holds the Moon up.

Three misunderstandings are common, and each experiment clears one away. The seasons do not come from the distance to the Sun. The phases of the Moon are not the shadow of the Earth. And eclipses do not come every month, because the path of the Moon is tilted by about five degrees.

The last experiment holds every new Moon from 2026 to 2030, with its true date, and finds which of them bring an eclipse and where on the Earth the shadow falls.""",r"""3 つの丸い天体と 1 つの明かりだけで、日々の多くのことが説明できます。7 月にメルボルンが寒く東京が暑いわけ、月がときどき細い鎌の形になるわけ、そして、まれに真昼の太陽が数分間だけ暗くなるわけです。

ここでは力を考える必要はありません。すべて幾何の話です。軸がどちらを向いているか、球のどちらの半分が照らされているか、3 つの点が一直線に並ぶかどうかです。月を支えているものが何かわかるよりずっと前、2 千年以上も昔の人々が、同じ考え方で食を予測していました。

よくある誤解が 3 つあり、実験が 1 つずつそれを解きます。季節は太陽までの距離で決まるのではありません。月の満ち欠けは地球の影ではありません。そして、月の道が約 5 度傾いているので、食は毎月は起こりません。

最後の実験には、2026 年から 2030 年までのすべての新月が、実際の日付とともに入っています。どの新月が日食になり、影が地球のどこに落ちるかがわかります。""",'physics','Classical mechanics: circular motion; spherical geometry: angles on a sphere; sine and cosine','古典力学（円運動）、球面幾何（球面上の角度）、三角関数','NASA Goddard Space Flight Center · Periodicity of Solar Eclipses','https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html',[
L('ec-seasons','1. A tilted spin makes the year','1. 傾いた回転が 1 年を作る',
 r"""The axis of the Earth leans by \(23.44^\circ\), and it leans the same way all year. In June the northern half is turned toward the Sun, in December the southern half. Nothing about the axis changes. Only the direction to the Sun does.

Try: Play a year at latitude \(-37.8^\circ\), Melbourne. Then set the tilt to \(0\) and play it again.

What counts for a town is the declination \(\delta\), the latitude at which the Sun stands overhead that day. It swings between \(-23.44^\circ\) and \(+23.44^\circ\). At noon the Sun stands \(90^\circ-|\varphi-\delta|\) high. A town goes round its circle of latitude once a day, and the edge of night cuts that circle into a long part and a short part. Their ratio is the length of the day.

A summer day is warm for both reasons at once: the Sun shines longer, and it stands higher, so each square meter catches more light. In midsummer the poles, with sunlight around the clock, even receive more in a day than the equator.

The distance to the Sun plays a small part only. The Earth is nearest to the Sun in early January, in the middle of the northern winter.""",
 r"""地球の自転軸は \(23.44^\circ\) 傾いていて、1 年中同じ方向に傾いたままです。6 月には北半球が、12 月には南半球が太陽の方を向きます。軸は何も変わりません。変わるのは太陽の方向だけです。

試す：緯度 \(-37.8^\circ\)（メルボルン）で 1 年を再生してください。次に傾きを \(0\) にして、もう一度再生してください。

町にとって大事なのは赤緯 \(\delta\)、つまりその日に太陽が真上に来る緯度です。\(-23.44^\circ\) と \(+23.44^\circ\) の間を行き来します。正午の太陽の高さは \(90^\circ-|\varphi-\delta|\) です。町は 1 日に 1 回、緯度の円を回り、昼と夜の境目がその円を長い部分と短い部分に分けます。その比が昼の長さです。

夏の日が暖かい理由は 2 つあり、同時に働きます。日の照る時間が長いことと、太陽が高いので 1 平方メートルが受ける光が多いことです。夏至のころの極では一日中日が照るので、1 日に受ける光は赤道よりも多くなります。

太陽までの距離の影響はわずかです。地球が太陽に最も近づくのは 1 月の初め、北半球の真冬です。""",
 [('Sun and tilt','太陽の赤緯',r"\sin\delta=\sin\varepsilon\,\sin\lambda"),
  ('Height at noon','正午の高さ',r"90^\circ-|\varphi-\delta|"),
  ('Half the day, as an angle','昼の半分（角度）',r"\cos H=-\tan\varphi\,\tan\delta"),
  ('Length of the day','昼の長さ',r"\frac{24}{\pi}\,H\ \text{h}"),
  ('Mean sunlight','平均の日光',r"\begin{aligned}\frac{S}{\pi}\bigl(&H\sin\varphi\sin\delta\\&+\cos\varphi\cos\delta\sin H\bigr)\end{aligned}")],
 r"Melbourne lies at \(\varphi=-37.8^\circ\). At the December solstice \(\delta=-23.4^\circ\), so \(\cos H=-\tan(-37.8^\circ)\tan(-23.4^\circ)=-0.3357\) and \(H=109.6^\circ\). The day lasts \(24\cdot109.6/180=14.62\) hours. In June the sign flips, \(H=70.4^\circ\), and the day has \(9.38\) hours. At noon the Sun stands \(90^\circ-14.4^\circ=75.6^\circ\) high in December and \(90^\circ-61.2^\circ=28.8^\circ\) in June.",
 r"メルボルンの緯度は \(\varphi=-37.8^\circ\) です。12 月の至では \(\delta=-23.4^\circ\) なので、\(\cos H=-\tan(-37.8^\circ)\tan(-23.4^\circ)=-0.3357\)、\(H=109.6^\circ\) です。昼は \(24\cdot109.6/180=14.62\) 時間続きます。6 月には符号が逆になり、\(H=70.4^\circ\) で昼は \(9.38\) 時間です。正午の太陽の高さは、12 月が \(90^\circ-14.4^\circ=75.6^\circ\)、6 月が \(90^\circ-61.2^\circ=28.8^\circ\) です。",
 r"The times here take the Sun as a point and leave out the air. Real tables count from the first to the last edge of the disc, and the air lifts the Sun by about half a degree near the horizon, so real days are several minutes longer. The sunlight is for the top of the air, with \(S=1361\ \mathrm{W/m^2}\); the small change with distance, about \(3\%\) either way, is left out. The hottest weeks come later than the solstice, because land and sea take time to warm.",
 r"ここでの時間は、太陽を点とみなし、空気を無視したものです。実際の暦では太陽の縁が出てから縁が沈むまでを数え、地平線の近くでは空気が太陽を約 0.5 度持ち上げて見せるので、本当の昼は数分長くなります。日光の強さは大気の上での値で、\(S=1361\ \mathrm{W/m^2}\) としています。距離による約 \(3\%\) の増減は省いています。最も暑い時期が至より遅れるのは、陸と海が温まるのに時間がかかるからです。",
 'Where on the Earth are day and night equally long on every date?','どの日でも昼と夜の長さが等しいのは、地球のどこですか？',
 r"On the equator: with \(\varphi=0\) the formula gives \(\cos H=0\), so \(H=90^\circ\) and the day has 12 hours.",r"赤道です。\(\varphi=0\) なら \(\cos H=0\)、\(H=90^\circ\) となり、昼はいつも 12 時間です。",
 [p('d','Day of the year','1 年の何日目か',1,365,1,172),p('lat',r'Latitude \(\varphi\) (°)',r'緯度 \(\varphi\)（°）',-90,90,.1,-37.8),p('eps',r'Tilt of the axis \(\varepsilon\) (°)',r'軸の傾き \(\varepsilon\)（°）',0,45,.1,23.4)]),
L('ec-phases','2. Half lit, all month','2. 1 か月ずっと、半分だけ照らされる',
 r"""The Moon has no light of its own. The Sun always lights exactly one half of it, except during an eclipse. As the Moon goes round us we see that lit half from different sides: all of it at full Moon, none of it at new Moon, and half of it in between.

Try: Drag the Moon once round and watch the dashed line. Where is the Moon when it meets the star again, and where is the Sun?

Call the angle between Sun and Moon in the sky \(\psi\). The lit share of the disc is \(\tfrac12(1-\cos\psi)\). It changes slowly near new and full Moon and quickly near the quarters. The angle also gives the time: a full Moon stands opposite the Sun and rises when the Sun sets, and a Moon in its first quarter rises around noon.

Against the stars the Moon needs \(27.32\) days for one turn. But the month from new Moon to new Moon is \(29.53\) days, because in the meantime the Earth has moved on and the Sun stands in a new direction. The Moon must turn \(27^\circ\) more to catch up. Rates subtract, not times.

In the southern half of the world the same Moon hangs upside down, and the waxing sickle opens the other way.""",
 r"""月は自分では光りません。食のときを除いて、太陽はいつも月のちょうど半分を照らしています。月が私たちのまわりを回るにつれて、その照らされた半分をいろいろな側から見ることになります。満月ではすべてが、新月ではまったく見えず、その中間では半分が見えます。

試す：月をゆっくり 1 周させ、破線を見てください。月が再び同じ恒星の方向に来たとき、太陽はどこにありますか。

空での太陽と月の間の角を \(\psi\) とします。円盤の照らされた割合は \(\tfrac12(1-\cos\psi)\) です。新月と満月の近くではゆっくり変わり、半月の近くでは速く変わります。この角度は時刻も教えてくれます。満月は太陽の反対側にあるので日の入りのころに昇り、上弦の月は正午ごろに昇ります。

恒星に対しては、月は \(27.32\) 日で 1 周します。しかし新月から次の新月までは \(29.53\) 日です。その間に地球が進み、太陽の方向が変わっているからです。月は追いつくまでにあと \(27^\circ\) 回らなければなりません。引き算をするのは周期ではなく、回る速さです。

南半球では、同じ月が上下逆さまに見え、満ちていく鎌の向きも逆になります。""",
 [('Lit share of the disc','照らされた割合',r"\tfrac12\,(1-\cos\psi)"),
  ('Month of phases','満ち欠けの周期',r"\frac1{T_{\text{syn}}}=\frac1{27.3217}-\frac1{365.256}"),
  ('Angle from the Sun','太陽からの角度',r"\psi=360^\circ\,\frac{t}{T_{\text{syn}}}")],
 r"The Moon gains \(1/27.3217-1/365.256=0.0338632\) turns a day on the Sun, so \(T_{\text{syn}}=29.5306\) days. Seven days after new Moon \(\psi=360^\circ\cdot7/29.5306=85.3^\circ\), and the lit share is \(\tfrac12(1-\cos85.3^\circ)=0.459\): just short of a half Moon.",
 r"月は 1 日に \(1/27.3217-1/365.256=0.0338632\) 周ずつ太陽に対して進むので、\(T_{\text{syn}}=29.5306\) 日です。新月から 7 日後には \(\psi=360^\circ\cdot7/29.5306=85.3^\circ\) で、照らされた割合は \(\tfrac12(1-\cos85.3^\circ)=0.459\) です。半月にわずかに足りません。",
 r"The Moon is drawn on a circle at a steady speed. Its real path is a little oval, and it runs faster when it is near, so a phase can come more than half a day earlier or later than here. The tilt of its path is left out as well; that is the subject of the next experiment. The time of rising is for a day in spring or autumn and changes with your latitude.",
 r"ここでは、月が円の上を一定の速さで回るとしています。実際の道は少しつぶれた楕円で、近いときほど速く動くので、月の形になる時刻はここでの値から半日以上ずれることがあります。道の傾きも省いています。それは次の実験で扱います。月の出の時刻は春分や秋分のころの目安で、緯度によって変わります。",
 'Can you see a full Moon at noon?','正午に満月を見ることはできますか？',
 r"No. A full Moon stands opposite the Sun, so at noon it is below the horizon, except near the poles.",r"できません。満月は太陽の反対側にあるので、極の近くを除けば、正午には地平線の下にあります。",
 [p('day','Days since new Moon','新月からの日数',0,59,.1,7),['view','You look from','見る場所',0,2,1,0,[['space','宇宙'],['the Earth','地球'],['the Moon','月']]]]),
L('ec-eclipse','3. Why not every month','3. なぜ毎月は起こらないのか',
 r"""At every new Moon the Moon passes between the Earth and the Sun, and still most new Moons bring no eclipse. Its path is tilted by \(5.145^\circ\) against the path of the Earth. At the distance of the Moon that small angle is more than five Earth radii, so the shadow usually passes above or below us.

Try: Set the tilt to \(0\) and count the eclipses in the left graph. Then put it back to \(5.15\).

Only near the two crossing points of the paths, the nodes, does the shadow reach the Earth. The Sun passes a node about every 173 days, and that opens a season of five weeks in which every new Moon brings an eclipse of the Sun somewhere.

What you see then depends on a coincidence. The Sun is 400 times as wide as the Moon and 400 times as far away, so both look half a degree wide. The full shadow is a cone about \(374\) thousand kilometers long, close to the distance of the Moon itself. When the Moon is near, the tip reaches the ground and draws a dark track a few hundred kilometers wide at most. When it is far, the tip ends in space and a bright ring is left.

After 223 months the whole pattern returns almost exactly. This is the saros, and it is how eclipses were first predicted.""",
 r"""新月のたびに月は地球と太陽の間を通りますが、ほとんどの新月では日食は起こりません。月の道は地球の道に対して \(5.145^\circ\) 傾いています。月の距離では、このわずかな角度が地球の半径の 5 倍を超える高さになるので、影はたいてい地球の上か下を通り過ぎます。

試す：傾きを \(0\) にして、左のグラフで日食の数を数えてください。それから \(5.15\) に戻してください。

影が地球に届くのは、2 つの道が交わる点、交点の近くだけです。太陽は約 173 日ごとに交点を通り、そのたびに約 5 週間の「食の季節」が開きます。その間の新月は、必ずどこかで日食になります。

そのとき何が見えるかは、ある偶然で決まります。太陽の幅は月の約 400 倍で、距離も約 400 倍です。そのためどちらも約 0.5 度の大きさに見えます。本影は長さ約 \(374\) 千 km の円錐で、月までの距離とほとんど同じです。月が近ければ先端が地面に届き、幅がせいぜい数百 km の暗い帯を描きます。月が遠ければ先端は宇宙で終わり、明るい輪が残ります。

223 か月たつと、この並びがほとんどそのまま戻ってきます。これをサロスといい、昔の人々はこれを使って食を予測しました。""",
 [('Length of the full shadow','本影の長さ',r"\frac{r_M\,d}{R_\odot-r_M}"),
  ('Shadow and tilt (F: angle from the node)','影の外れ（F は交点からの角）',r"\gamma\approx5.2\,\sin F"),
  ('Touches the Earth if','地球に触れる条件',r"|\gamma|<1.54"),
  ('Saros','サロス',r"\begin{aligned}223\cdot29.530589&=6585.32\\242\cdot27.212221&=6585.36\end{aligned}")],
 r"The distance from the Sun to the Moon at new Moon is \(d=149{,}598-384=149{,}214\) thousand km. With \(r_M=1.737\) and \(R_\odot=695.7\) the full shadow is \(1.7374\cdot149{,}214/(695.7-1.7374)=373.6\) thousand km long. The surface of the Earth is \(384.4-6.4=378\) thousand km behind an average Moon: the tip falls short, and a ring is left. On August 2, 2027 the Moon stands at \(357\) thousand km, the ground is \(351\) behind it, and the eclipse is total over Luxor.",
 r"新月のとき、太陽から月までの距離は \(d=149{,}598-384=149{,}214\) 千 km です。\(r_M=1.737\)、\(R_\odot=695.7\) とすると、本影の長さは \(1.7374\cdot149{,}214/(695.7-1.7374)=373.6\) 千 km です。平均的な距離の月から地表までは \(384.4-6.4=378\) 千 km なので、先端は届かず、輪が残ります。2027 年 8 月 2 日には月は \(357\) 千 km にあり、地表までは \(351\) 千 km なので、ルクソールの空で皆既日食になります。",
 r"Never look at the Sun without a proper eclipse filter, even when only a thin sickle is left. The dates and places are computed with short formulas from Jean Meeus's Astronomical Algorithms. For 2021 to 2030 they give the same 22 solar eclipses as NASA's list, with times within about a minute; places are good to a few degrees, so use NASA's maps to plan a journey. When you change the distance or the tilt, the date stays but the eclipse is no longer the real one. Radii are from NASA's fact sheets.",
 r"太陽が細い鎌の形になっていても、専用の日食グラスなしで太陽を見てはいけません。日付と場所は、ジャン・メーウスの Astronomical Algorithms にある短い式で計算しています。2021 年から 2030 年までについては NASA の一覧と同じ 22 回の日食になり、時刻の差は 1 分ほどです。場所には数度のずれがあるので、旅行の計画には NASA の地図を使ってください。距離や傾きを変えると、日付はそのままでも、実際の食とは違うものになります。半径は NASA の資料の値です。",
 'Why is there never an eclipse of the Sun at full Moon?','満月のときに日食が起こらないのはなぜですか？',
 r"At full Moon the Moon stands on the far side of the Earth, away from the Sun, so it cannot cover the Sun. It can only enter the shadow of the Earth: an eclipse of the Moon.",
 r"満月のとき、月は地球をはさんで太陽の反対側にあるので、太陽を隠すことはできません。地球の影に入ることはあり、それが月食です。",
 [p('n','New Moon, counted from January 2026','2026 年 1 月から数えた新月',0,61,1,19),p('dist','Distance of the Moon (thousand km)','月までの距離（千 km）',356,407,1,357),p('inc','Tilt of its path (°)','道の傾き（°）',0,10,.05,5.15),['view','Show','表示',0,2,1,0,[['the month','1 か月'],['the shadow','地球上の影'],['true scale','本当の縮尺']]]])])
