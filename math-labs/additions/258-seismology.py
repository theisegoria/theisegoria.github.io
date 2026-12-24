# Addition by hand: seismology (exec'd by build.py). All three labs are 3D.
add_expansion('seismology','Seismology: listening to the inside of the Earth','地震学：地球の内部を聴く',r"""No one has drilled more than about twelve kilometers into the Earth, yet we know that it has a liquid core with a solid ball in its middle, and how large each one is. Earthquakes told us.

When a fault slips it sends out waves, and sensitive instruments all over the globe record them. A wave that squeezes the rock and a wave that shears it travel at different speeds, bend as the rock changes, and behave quite differently when they meet a liquid.

From how long each wave took, and from where some of them fail to arrive, the inside of the planet can be worked out without ever going there. These experiments show the four ways in which rock shakes, follow the rays through a cutaway Earth into the shadow of its core, and use three seismograms to find where an earthquake happened.""",r"""地面を 12 km ほどより深く掘った人はいません。それでも、地球には液体の核があり、その中心に固体の球があること、そしてそれぞれの大きさがわかっています。教えてくれたのは地震です。

断層がずれると波が出て、世界中の高感度の計器がそれを記録します。岩を押し縮める波と、岩をずらす波は、違う速さで進み、岩の性質が変わると曲がり、液体に出会うとまったく違う振る舞いをします。

それぞれの波が届くまでの時間と、届くはずの波が届かない場所から、行ったことのない地球の内部を知ることができます。ここでの実験では、岩の 4 つの揺れ方を見て、切り開いた地球の中を通る波を核の影まで追い、3 つの地震波形から震源の場所を突き止めます。""",'physics','Waves, Snell’s law, elasticity, angles on a sphere','波、スネルの法則、弾性、球面上の角度','R. van der Hilst and S. Burdick · Introduction to Seismology (MIT OpenCourseWare 12.510)','https://ocw.mit.edu/courses/12-510-introduction-to-seismology-spring-2010/',[
L('se-waves','1. Four ways for rock to shake','1. 岩の 4 つの揺れ方',
 r"""Rock is elastic: squeeze it or shear it and it springs back. That gives it two kinds of wave in its interior, and two more that cling to its surface.

Try: Go through the four waves and watch the painted squares. In the Rayleigh wave, drag the instrument down until the loop turns the other way.

A P wave pushes and pulls along its path, like sound, and it arrives first. An S wave moves the rock across its path. It is slower, usually larger, and it needs a material that resists shear, so it cannot pass through a liquid.

A free surface can carry waves of its own. In a Rayleigh wave each point goes round an ellipse, moving backward at the top, and the motion fades within about one wavelength of depth. In a Love wave the ground slides from side to side, held in a slow upper layer that bends the wave back toward the surface again and again.

Surface waves spread over an area instead of a volume, so they weaken more slowly with distance. Far from a shallow earthquake they are the largest waves on the record.""",
 r"""岩は弾性体です。押し縮めても、ずらしても、元に戻ろうとします。そのため、内部を進む波が 2 種類と、表面に沿って進む波がさらに 2 種類あります。

試す：4 つの波を順に選び、描かれたます目を見てください。レイリー波では、輪の回る向きが逆になるまで計器を下へドラッグしてください。

P 波は、音と同じように進む向きに沿って押したり引いたりする波で、最初に届きます。S 波は、進む向きに直角に岩を動かします。P 波より遅く、ふつうは振れが大きく、ずれに抵抗する物質が必要なので、液体の中は通れません。

自由な表面には、表面だけの波が生まれます。レイリー波では、地面の各点が楕円を描き、上のところで後ろ向きに動きます。揺れは、深さが 1 波長ほどになるとほとんど消えます。ラブ波では、地面が左右に動きます。波を何度も表面へ曲げ戻す、遅い上層の中に閉じ込められています。

表面波は立体ではなく面に広がるので、遠くへ行っても弱まりにくい波です。浅い地震から遠く離れた所の記録では、表面波が最も大きくなります。""",
 [('P speed','P 波の速さ',r"\alpha=\sqrt{\frac{\lambda+2\mu}{\rho}}"),('S speed','S 波の速さ',r"\beta=\sqrt{\frac{\mu}{\rho}}"),
  ('Rayleigh speed \\(c\\)','レイリー波の速さ \\(c\\)',r"\begin{aligned}&\Bigl(2-\frac{c^2}{\beta^2}\Bigr)^2\\&\quad{}=4\sqrt{1-\frac{c^2}{\alpha^2}}\sqrt{1-\frac{c^2}{\beta^2}}\end{aligned}"),
  ('Love speed \\(c\\)','ラブ波の速さ \\(c\\)',r"\begin{aligned}&\tan(kHp)=\frac{\mu_2q}{\mu_1p}\\&p=\sqrt{c^2/\beta_1^2-1}\\&q=\sqrt{1-c^2/\beta_2^2}\end{aligned}")],
 r'In the firm ground here the S speed is 400 m/s and the P speed \(\sqrt3\times400=693\) m/s. The Rayleigh wave travels at \(0.919\times400=368\) m/s for every wavelength. With a wavelength of 80 m its loops turn the other way below \(0.193\times80=15.4\) m. A Love wave of the same length, in 15 m of soil with an S speed of 200 m/s, travels at 290 m/s; at 40 m it slows to 233 m/s, because the shorter wave feels mostly the soil.',
 r'ここでの硬い地盤では、S 波の速さは 400 m/s、P 波の速さは \(\sqrt3\times400=693\) m/s です。レイリー波は、どの波長でも \(0.919\times400=368\) m/s で進みます。波長 80 m のとき、\(0.193\times80=15.4\) m より深いところで輪の回る向きが逆になります。同じ波長のラブ波は、S 波の速さが 200 m/s で厚さ 15 m の土があるとき、290 m/s で進みます。波長 40 m では 233 m/s に下がります。短い波ほど、主に土の影響を受けるからです。',
 r'The ground has \(\lambda=\mu\), a common approximation for rock, and loses no energy. The P and S waves are plane waves in the body of the rock; at a free surface they would reflect and partly change into each other. The motion is exaggerated enormously: in a real wave the ground moves by a tiny fraction of a wavelength. Real ground has many layers, so its Rayleigh waves also travel at speeds that depend on wavelength.',
 r'地盤は、岩の近似としてよく使われる \(\lambda=\mu\) とし、エネルギーは失われないものとしています。P 波と S 波は岩の内部の平面波です。自由な表面では反射し、一部は互いに変わります。動きは非常に大きく誇張しています。実際の波で地面が動く距離は、波長のごくわずかな割合です。実際の地盤には多くの層があるので、レイリー波の速さも波長によって変わります。',
 'Why can an S wave not travel through a liquid?','S 波が液体の中を進めないのはなぜですか？',
 r'An S wave needs a force that pulls a sheared piece of material back into shape. A liquid flows instead of pushing back, so its shear modulus \(\mu\) is zero and the speed \(\sqrt{\mu/\rho}\) is zero too. A P wave survives, because a liquid still resists being squeezed.',
 r'S 波には、ずれた物質を元の形に戻す力が必要です。液体は押し返さずに流れるので、剛性率 \(\mu\) は 0 で、速さ \(\sqrt{\mu/\rho}\) も 0 です。液体も押し縮めには抵抗するので、P 波は進めます。',
 [c('wave','Wave','波',0,3,1,2,[['P','P 波'],['S','S 波'],['Rayleigh','レイリー波'],['Love','ラブ波']]),p('lam','Wavelength (m)','波長（m）',40,120,5,80),p('depth','Depth of the instrument (m)','計器の深さ（m）',0,55,1,0)]),
L('se-globe','2. The shadow of the core','2. 核の影',
 r"""Send waves down from an earthquake and they do not travel in straight lines. Deep rock is stiffer, so the lower part of each wave runs ahead, and the ray curves back up to the surface.

Try: Drag the station round the rim. Watch the first arrival vanish past 98 degrees and return near 145. Then switch to S waves.

Because the planet is a sphere, Snell’s law has the radius in it: \(r\sin i/v\) stays the same all along a ray. A ray that leaves more steeply dives deeper, comes up farther away, and arrives later. Up to about 98 degrees from the earthquake this works perfectly.

Then the ray grazes the core. The core is liquid iron, in which P waves drop to 60 percent of their speed, so a ray that enters is bent sharply inward and comes up far beyond. Between the two lies a band round the globe with no direct P wave, the shadow of the core. Direct S waves never return at all past about 103 degrees, and that shows that the outer core is liquid.

The faint P waves that do arrive inside the shadow have touched a solid ball at the center.""",
 r"""震源から下へ向かった波は、まっすぐには進みません。深い岩ほど硬いので、波の下側が先に進み、経路は曲がって地表へ戻ってきます。

試す：観測点を縁に沿ってドラッグしてください。最初に届く波が 98 度を過ぎると消え、145 度付近で戻ってくるのを見てください。次に S 波に切り替えてください。

地球は球なので、スネルの法則には半径が入ります。\(r\sin i/v\) は、1 本の経路のどこでも同じ値です。急な角度で出た波ほど深くもぐり、より遠くに、より遅く現れます。震源から約 98 度までは、この通りになります。

その先では、経路が核をかすめます。外核は液体の鉄で、P 波の速さが 60 % に落ちるので、中に入った波は急に内側へ曲げられ、ずっと遠くに現れます。その間に、直達 P 波が届かない帯が地球をぐるりと囲みます。これが核の影です。直達 S 波は、約 103 度を過ぎると二度と現れません。このことから、外核が液体であるとわかります。

影の中にもかすかな P 波が届きます。それは、中心にある固体の球に触れた波です。""",
 [('Snell’s law in a sphere','球でのスネルの法則',r"p=\frac{r\sin i}{v(r)}=\text{const}"),('Turning point','折り返す点',r"\frac{r_t}{v(r_t)}=p"),
  ('Distance','距離',r"\Delta=2p\int_{r_t}^{R}\frac{dr}{r\sqrt{r^2/v^2-p^2}}"),('Travel time','到着までの時間',r"T=2\int_{r_t}^{R}\frac{r/v^2}{\sqrt{r^2/v^2-p^2}}\,dr"),('Slope of the curve','走時曲線の傾き',r"\frac{dT}{d\Delta}=p")],
 r'A station 60 degrees away is 6672 km along the surface. Its P ray goes down to 1552 km and arrives after 10 min 7 s; the S wave needs 18 min 22 s, so the two are 8 min 15 s apart. At the top of the core \(v\) falls from 13.72 to 8.06 km/s. The last direct P ray comes up at 98.4 degrees and the rays through the core begin again at 145.1. The last direct S ray comes up at 102.7 degrees.',
 r'60 度離れた観測点は、地表に沿って 6672 km の所にあります。そこへ届く P 波は深さ 1552 km まで下がり、10 分 7 秒後に届きます。S 波は 18 分 22 秒かかるので、差は 8 分 15 秒です。核の表面で、速さは 13.72 km/s から 8.06 km/s に下がります。最後の直達 P 波は 98.4 度に現れ、核を通った波は 145.1 度から再び現れます。最後の直達 S 波は 102.7 度に現れます。',
 r'The speeds come from the Preliminary Reference Earth Model, with ordinary crust in place of its ocean and the source at the surface. Only direct rays are drawn: reflections, waves that change type at the core, and waves that creep round its edge are left out. Because of that creeping, textbooks often quote the shadow as roughly 104 to 140 degrees. Brightness is not shown, and the time runs 100 times faster than real.',
 r'速さは標準的な地球モデル PREM の値で、海の代わりにふつうの地殻を置き、震源は地表にあるとしています。描いているのは直達波だけで、反射した波、核で種類の変わる波、核の縁を回り込む波は省いています。回り込む波があるため、教科書では影をおよそ 104 度から 140 度とすることがよくあります。波の強さは示していません。時間は実際の 100 倍の速さで進みます。',
 'How do we know that the outer core is liquid?','外核が液体であることは、どうしてわかるのですか？',
 r'Direct S waves reach every station out to about 103 degrees and none beyond it. Those missing rays are exactly the ones that would have to cross the core. A shear wave is stopped only by something with no stiffness in shear, that is, by a liquid.',
 r'直達 S 波は、約 103 度までのどの観測点にも届き、その先にはまったく届きません。届かないのは、ちょうど核を横切らなければならない波です。せん断の波を止めるのは、ずれに対する硬さをもたないもの、つまり液体だけです。',
 [p('delta','Distance of the station (degrees)','観測点までの距離（度）',1,179,1,60),c('wave','Wave','波',0,1,1,0,[['P','P 波'],['S','S 波']]),c('site','Earthquake','地震',0,3,1,0,[['Japan','日本'],['Chile','チリ'],['Sumatra','スマトラ'],['Alaska','アラスカ']])]),
L('se-locate','3. Find the earthquake','3. 震源を探す',
 r"""One seismogram is enough to say how far away an earthquake was. The P wave always wins the race against the S wave, and the farther they run, the bigger its lead.

Try: Drag each marker to the start of the large S wave and watch the circles close on one point. Then try another earthquake.

It is like counting the seconds between lightning and thunder. The time between P and S gives the distance, read from the travel-time curves of the previous experiment, but nothing about the direction. So the earthquake lies somewhere on a circle drawn on the globe around the station.

A second station gives a second circle, which crosses the first in two places. A third decides between them. With real picks the circles never quite meet, and the best location is the one that misses all of them by the least.

The clock at the source never enters. That is why the difference of two arrivals is so useful: nobody needs to know in advance when the earthquake happened.""",
 r"""地震波形が 1 つあれば、地震がどれだけ遠くで起きたかがわかります。P 波はいつも S 波より先に着き、遠くまで走るほど、その差は大きくなります。

試す：それぞれの印を、大きな S 波が始まる所までドラッグし、円が 1 点に集まるのを見てください。次に別の地震を試してください。

稲妻と雷鳴の間の秒数を数えるのと同じです。P 波と S 波の時間差から、前の実験の走時曲線を使って距離がわかります。ただし、方向はわかりません。ですから震源は、観測点を中心に地球の上に描いた円の、どこかにあります。

2 つ目の観測点からは 2 つ目の円が得られ、1 つ目の円と 2 か所で交わります。3 つ目の観測点が、そのどちらかを決めます。実際の読み取りでは円がぴったり 1 点で交わることはなく、どの円からのずれも最も小さくなる位置を選びます。

震源での時刻は、どこにも出てきません。2 つの到着時刻の差が役に立つのはそのためで、地震がいつ起きたかを前もって知る必要がないのです。""",
 [('Lead of the P wave','P 波のリード',r"t_S-t_P=T_S(\Delta)-T_P(\Delta)"),('Nearby earthquakes','近い地震',r"d=\frac{t_S-t_P}{1/\beta-1/\alpha}"),('Distance on the globe','地球上の距離',r"\cos\Delta_i=\mathbf n\cdot\mathbf s_i"),('Best fit','最もよく合う位置',r"\min_{\mathbf n}\sum_i\bigl(\Delta_i(\mathbf n)-\Delta_i\bigr)^2")],
 r'For the 2011 earthquake off Japan the S wave follows the P wave by 412 s in Anchorage, 456 s in Honolulu and 397 s in Bangkok. The curves turn these into 46.7, 53.6 and 44.4 degrees, or 5190, 5960 and 4940 km. The three circles meet near 38.3° N, 142.3° E, within 10 km of the published epicenter. Picking Bangkok’s S wave 60 s too early moves that circle by about 900 km.',
 r'2011 年の日本の沖の地震では、S 波は P 波から、アンカレジで 412 秒、ホノルルで 456 秒、バンコクで 397 秒遅れて届きます。走時曲線を使うと、距離は 46.7 度、53.6 度、44.4 度、つまり 5190 km、5960 km、4940 km です。3 つの円は北緯 38.3 度、東経 142.3 度の近くで交わり、公表されている震央から 10 km 以内です。バンコクの S 波を 60 秒早く読み取ると、その円は約 900 km ずれます。',
 r'The seismograms are synthetic: the arrival times come from the Earth model, the shapes of the waves do not. The Earth is taken as a perfect sphere, with the source and the stations at its surface, and each city stands for a station near it. Epicenters and magnitudes are the published ones. Real networks use hundreds of stations, solve for the depth as well, and mostly rely on P times alone.',
 r'地震波形は合成したものです。到着時刻は地球モデルから計算していますが、波の形は計算したものではありません。地球は完全な球とし、震源も観測点も地表にあるとしています。都市の名前は、その近くの観測点を表します。震央とマグニチュードは公表されている値です。実際の観測網は何百もの観測点を使い、深さも同時に求め、多くは P 波の時刻だけを使います。',
 'Why are two stations not enough?','観測点が 2 つでは足りないのはなぜですか？',
 r'Each station gives only a distance, so the earthquake lies on a circle around it. Two circles on a sphere generally cross at two points, and nothing in the two records says which one is right. A third circle passes through only one of them.',
 r'それぞれの観測点からわかるのは距離だけなので、震源はそのまわりの円の上にあります。球面上の 2 つの円はふつう 2 点で交わり、2 つの記録だけではどちらが正しいか決まりません。3 つ目の円は、そのうちの 1 点だけを通ります。',
 [c('event','Earthquake','地震',0,3,1,0,[['Japan','日本'],['Chile','チリ'],['Sumatra','スマトラ'],['Alaska','アラスカ']]),p('s1','S minus P, first station (s)','S 波と P 波の差、1 番目（秒）',40,720,2,412),p('s2','S minus P, second station (s)','S 波と P 波の差、2 番目（秒）',40,720,2,456),p('s3','S minus P, third station (s)','S 波と P 波の差、3 番目（秒）',40,720,2,336)])])
