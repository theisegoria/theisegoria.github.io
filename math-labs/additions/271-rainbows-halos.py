# Addition by hand: rainbows and halos (exec'd by build.py). All three labs are 3D.
add_expansion('rainbows-halos','Rainbows and halos: angles written on the sky','虹と暈：空に描かれる角度',r"""Stand with the Sun behind you and rain in front, and a colored arc appears at an angle of about \(42^\circ\) from the shadow of your head. On another day thin, high cloud covers the Sun, and a pale ring surrounds it at \(22^\circ\). Both angles are always the same. They are not properties of the cloud or the place but of two shapes, the sphere and the hexagon, and of how strongly water and ice bend light.

A raindrop sends light in every direction, and so does an ice crystal. What makes a bow or a ring is that the angle through which light is turned has a smallest value. Near a smallest value a small change in where the ray enters hardly changes where it leaves, so rays pile up at that one angle and the sky is brightest there. The mathematics is that of a minimum, \(D^\prime=0\).

Color comes in because the refractive index of water and ice is a little larger for violet light than for red. Each color has its own angle, and the arcs of the different colors lie side by side.

René Descartes found the angle of the bow in 1637 by following many rays through one drop by hand. The experiments here do the same: rays through a drop, the bow as seen from a field, a hill and an aircraft, and sixty thousand ice crystals that fall every which way or lie flat in the air.""",r"""太陽を背にして雨の方を向くと、自分の頭の影から約 \(42^\circ\) のところに色のついた弧が現れます。別の日には、薄く高い雲が太陽にかかり、\(22^\circ\) のところに淡い輪ができます。どちらの角度もいつも同じです。雲や場所によって決まるのではなく、球と六角形という 2 つの形と、水や氷が光を曲げる強さで決まるからです。

雨粒は光をあらゆる方向へ送ります。氷の結晶も同じです。それでも弧や輪ができるのは、光の曲がる角度に最小値があるからです。最小値の近くでは、光線の入る場所が少し変わっても出ていく向きはほとんど変わりません。そのため光線がその角度に集まり、空はそこで最も明るくなります。数学でいえば、極小の条件 \(D^\prime=0\) です。

色がつくのは、水と氷の屈折率が赤い光より紫の光でわずかに大きいからです。色ごとに角度が違い、それぞれの弧が並んで見えます。

ルネ・デカルトは 1637 年に、1 つの水滴を通る多数の光線を手で計算し、虹の角度を求めました。ここでの実験も同じことをします。水滴を通る光線、野原と丘と飛行機から見た虹、そして、あらゆる向きに、または水平に落ちる 6 万個の氷の結晶を通る光線です。""",'physics','Refraction and reflection, Snell’s law; the minimum of a function; angles in space','屈折と反射、スネルの法則、関数の極小、空間の角度','R. Stull · Practical Meteorology, chapter 22, Atmospheric Optics','https://www.eoas.ubc.ca/books/Practical_Meteorology/mse3/Ch22-Optics.pdf',[
L('rh-drop','1. Through one drop, and why 42 degrees','1. 水滴の中の光と 42° の理由',
 r"""Sunlight enters a round drop, bends, reflects from the back wall and bends again on the way out. The only thing that differs from ray to ray is how far from the middle it enters. Call that height \(b\), with the radius of the drop as \(1\).

Try: Drag the gold knob slowly from the middle of the drop to its edge, and watch the outgoing ray swing out to \(42^\circ\) and come back.

At the surface \(\sin i=b\) and, by Snell's law, \(\sin r=b/n\). Entering and leaving each turn the ray by \(i-r\), and the reflection turns it by \(180^\circ-2r\). The sum is \(D=180^\circ+2i-4r\), so the ray leaves at \(180^\circ-D=4r-2i\) from the direction away from the Sun.

This angle grows with \(b\), reaches a largest value, and falls again. At the turning point many neighboring rays leave together, and that is the bow. Setting the derivative to zero gives \(\cos i=\sqrt{(n^2-1)/3}\). For red light it happens at \(b=0.86\) and the angle is \(42.3^\circ\); for violet, with its larger index, \(40.4^\circ\).

Light that reflects twice makes the second bow. Its angle has a smallest value instead of a largest one, \(50.5^\circ\) for red, so its colors run the other way and the sky between the two bows gets no light from either. This darker band is named after Alexander of Aphrodisias, who described it around the year 200.""",
 r"""太陽の光は丸い水滴に入って曲がり、奥の壁で反射し、出るときにまた曲がります。光線ごとに違うのは、中心からどれだけ離れて入るかだけです。水滴の半径を \(1\) として、この高さを \(b\) とします。

試す：金色のつまみを水滴の中央から縁までゆっくり動かし、出ていく光線が \(42^\circ\) まで開いてから戻るようすを見てください。

表面では \(\sin i=b\) で、スネルの法則から \(\sin r=b/n\) です。入るときと出るときに光線はそれぞれ \(i-r\) だけ曲がり、反射で \(180^\circ-2r\) だけ曲がります。合計は \(D=180^\circ+2i-4r\) なので、光線は太陽と反対の方向から \(180^\circ-D=4r-2i\) の角度で出ていきます。

この角度は \(b\) とともに大きくなり、最大値に達してから小さくなります。折り返しのところでは、隣り合う多くの光線がそろって出ていきます。これが虹です。微分を \(0\) とおくと \(\cos i=\sqrt{(n^2-1)/3}\) が得られます。赤い光では \(b=0.86\) で起こり、角度は \(42.3^\circ\) です。屈折率の大きい紫の光では \(40.4^\circ\) です。

2 回反射した光は副虹を作ります。こちらの角度には最大値ではなく最小値があり、赤で \(50.5^\circ\) です。そのため色の順が逆になり、2 つの虹の間の空にはどちらの光も届きません。この暗い帯は、200 年ごろにこれを記したアフロディシアスのアレクサンドロスにちなんで名づけられています。""",
 [('Snell’s law at the surface','表面でのスネルの法則',r"\sin i=b,\qquad \sin r=\frac bn"),
  ('Total turn, \\(k\\) reflections','全体の曲がり（反射 \\(k\\) 回）',r"D=2(i-r)+k\,(180^\circ-2r)"),
  ('Turning ray','折り返す光線',r"\cos i=\sqrt{\frac{n^2-1}{k\,(k+2)}}"),
  ('Main bow, from the antisolar point','主虹の角度（対日点から）',r"\theta_1=4r-2i"),
  ('Second bow','副虹の角度',r"\theta_2=180^\circ+2i-6r")],
 r"For red light, \(n=1.3315\). The turning ray has \(\cos i=\sqrt{0.77289/3}=0.50757\), so \(i=59.50^\circ\) and \(b=\sin i=0.8616\). Inside, \(\sin r=0.8616/1.3315=0.6471\) gives \(r=40.32^\circ\). The bow stands at \(4\cdot40.32^\circ-2\cdot59.50^\circ=42.3^\circ\). For violet, \(n=1.3446\) gives \(40.4^\circ\): the bow is \(1.9^\circ\) wide.",
 r"赤い光では \(n=1.3315\) です。折り返す光線は \(\cos i=\sqrt{0.77289/3}=0.50757\) なので、\(i=59.50^\circ\)、\(b=\sin i=0.8616\) です。中では \(\sin r=0.8616/1.3315=0.6471\) から \(r=40.32^\circ\) です。虹の角度は \(4\cdot40.32^\circ-2\cdot59.50^\circ=42.3^\circ\) となります。紫では \(n=1.3446\) から \(40.4^\circ\) で、虹の幅は \(1.9^\circ\) です。",
 r"Rays are a good picture for drops of rain, which are a millimeter or so across. In fog the drops are so small that light spreads out as a wave, the colors overlap, and the bow turns broad and white. Large drops are also flattened as they fall, which changes the bow slightly. The brightness here counts rays and the light lost at each surface, not the wave ripples just inside the bow.",
 r"光線の考え方は、直径 1 ミリ前後の雨粒にはよく合います。霧の粒はとても小さく、光が波として広がるため、色が重なって幅の広い白い虹になります。大きな雨粒は落ちるときに平たくなり、虹が少し変わります。ここでの明るさは、光線の数と各表面で失われる光を数えたもので、虹のすぐ内側にできる波の縞は含みません。",
 'Why is the sky brighter inside the main bow than just outside it?','主虹の内側の空が、すぐ外側より明るいのはなぜですか？',
 r"Light that is reflected once leaves at every angle from \(0^\circ\) up to about \(42^\circ\), and at none beyond it.",
 r"1 回反射した光は \(0^\circ\) から約 \(42^\circ\) までのすべての角度に出ていきますが、それより外には出ていかないからです。",
 [p('b',r'Height of entry \(b\)',r'入る高さ \(b\)',0,.995,.005,.86),['k','Reflections inside','中での反射',1,2,1,1,[['one','1 回'],['two','2 回']]],p('lam','Color, wavelength (µm)','色（波長、µm）',.4,.7,.01,.7),['show','Show','表示',0,2,1,0,[['one ray','光線 1 本'],['a beam','光の束'],['the cone','円錐']]]]),
L('rh-sky','2. Where the bow stands in the sky','2. 虹は空のどこに見えるか',
 r"""Every drop in the sky sends out its own cone of red light and its own cone of violet. You see a drop shine red only if your eye happens to lie on its red cone, that is, if the drop stands \(42.3^\circ\) away from the point opposite the Sun. All such drops together form a circle round the shadow of your head.

Try: Drag the Sun down to the horizon and then up past \(42^\circ\), and compare the field with the aircraft.

On level ground most of that circle is hidden. The point opposite the Sun is as far below the horizon as the Sun is above it, so the top of the bow stands at \(42.3^\circ-h\). A low Sun gives a tall bow. At sunset it is a half circle. With the Sun higher than \(42.3^\circ\) there is no bow to be seen from flat ground, which is why summer rainbows come in the morning and late afternoon.

What hides the rest is only the ground. From a hilltop you look down into rain that fills a valley, and the arc continues below the horizon. From an aircraft nothing is in the way and the rainbow is a full ring, with the shadow of the aircraft at its center.

The bow has no place. Two people side by side see light from different drops, and nobody can walk to its foot.""",
 r"""空の雨粒はどれも、赤い光の円錐と紫の光の円錐を 1 つずつ送り出しています。ある雨粒が赤く光って見えるのは、あなたの目がその赤い円錐の上にあるとき、つまり雨粒が太陽の反対側の点から \(42.3^\circ\) 離れているときだけです。そのような雨粒を集めると、頭の影を中心とする円になります。

試す：太陽を地平線まで下げ、次に \(42^\circ\) より高く上げて、野原と飛行機を比べてください。

平らな地面の上では、この円の大部分が隠れます。太陽の反対側の点は、太陽が地平線の上にあるのと同じ角度だけ下にあるので、虹の頂上の高さは \(42.3^\circ-h\) です。太陽が低いほど虹は高くなり、日没には半円になります。太陽が \(42.3^\circ\) より高いと、平らな地面からは虹が見えません。夏の虹が朝と夕方に現れるのはこのためです。

残りを隠しているのは地面だけです。丘の上から谷に降る雨を見下ろすと、弧は地平線の下まで続きます。飛行機からは何もさえぎるものがなく、虹は完全な輪になり、その中心に飛行機の影があります。

虹には場所がありません。並んで立つ 2 人は別々の雨粒の光を見ていて、虹のふもとまで歩いていくことは誰にもできません。""",
 [('Top of the bow','虹の頂上',r"\text{top}=\theta-h"),
  ('Direction at the angle \\(\\omega\\) round the bow','虹に沿った角 \\(\\omega\\) の方向',r"\begin{aligned}\sin(\text{height})&=\cos h\sin\theta\cos\omega\\&\quad{}-\sin h\cos\theta\end{aligned}"),
  ('Share of the circle above level ground','平らな地面の上に見える割合',r"\frac1\pi\arccos\frac{\tan h}{\tan\theta}"),
  ('Angles for red light','赤い光の角度',r"\theta_1=42.3^\circ,\qquad\theta_2=50.5^\circ")],
 r"The Sun stands at \(h=20^\circ\). The top of the main bow is at \(42.3^\circ-20^\circ=22.3^\circ\), and the top of the second at \(50.5^\circ-20^\circ=30.5^\circ\). On flat ground the visible share is \(\arccos(0.36397/0.90987)/\pi=\arccos(0.4000)/\pi=0.369\): a little over a third of the circle. From the hilltop, with 25° of downward view, it is \(59\%\).",
 r"太陽の高さが \(h=20^\circ\) のとき、主虹の頂上は \(42.3^\circ-20^\circ=22.3^\circ\)、副虹の頂上は \(50.5^\circ-20^\circ=30.5^\circ\) です。平らな地面の上で見える割合は \(\arccos(0.36397/0.90987)/\pi=\arccos(0.4000)/\pi=0.369\) で、円の 3 分の 1 を少し超えます。25° 下まで見下ろせる丘の上からは \(59\%\) です。",
 r"The computed sky shows rain everywhere at equal strength. A real shower covers only part of the view, so often one leg of the bow is bright and the rest is missing. Rain close to you shows a bow too, even below the horizon: watch the spray of a garden hose. The brightness against the background is a choice of this picture and depends on the weather.",
 r"計算した空では、雨がどこにも同じ強さで降っています。本物のにわか雨は視野の一部だけを覆うので、虹の片足だけが明るく、残りが見えないこともよくあります。近くの水滴も虹を見せ、それは地平線の下にも現れます。庭のホースのしぶきで確かめられます。背景に対する明るさはこの図で選んだもので、実際には天気によって変わります。",
 'The Sun is 30 degrees above the horizon. How high is the top of the main bow?','太陽の高さが 30 度のとき、主虹の頂上の高さはいくらですか？',
 r"\(42.3^\circ-30^\circ=12.3^\circ\).",r"\(42.3^\circ-30^\circ=12.3^\circ\) です。",
 [p('h','Height of the Sun (°)','太陽の高さ（°）',0,60,1,20),['view','You are','いる場所',0,2,1,0,[['in a field','野原'],['on a hilltop','丘の上'],['in an aircraft','飛行機']]]]),
L('rh-halo','3. Ice crystals: rings and sun dogs','3. 氷の結晶が作る輪と幻日',
 r"""High, thin clouds are made of small ice crystals, and most of them are six-sided prisms. A ray that enters one side and leaves through the side after next has passed through a wedge of \(60^\circ\). A ray that uses the flat end and a side has passed through one of \(90^\circ\).

Try: Turn the crystal until the bend is smallest, then lower the wobble to a few degrees and watch the ring break up into two bright spots.

A wedge bends light least when the ray crosses it symmetrically. Then \(r=A/2\) inside, and the bend is \(2\arcsin(n\sin\frac A2)-A\). For ice this is \(21.7^\circ\) with \(A=60^\circ\) and \(45.3^\circ\) with \(A=90^\circ\). Crystals lying every which way send light at all larger angles, never at smaller ones. So a ring appears with a sharp, reddish inner edge and a dark sky inside it.

Flat plates behave differently. Like falling leaves, they settle with their large faces level, and then only their upright sides can act as the wedge. The ring thins out and its light gathers left and right of the Sun, at the Sun's own height: the sun dogs. The light passes the plate at a slant, which works like a larger index, so the dogs drift away from the ring as the Sun climbs.

The picture of the sky is computed, not drawn: each ray is followed through a whole prism until it comes out. With flat plates and the Sun below about \(32^\circ\), a small bright arc also appears high above the Sun. Nobody put it there. It is light that enters the top of a plate and leaves through a side, the circumzenithal arc.""",
 r"""高いところの薄い雲は小さな氷の結晶でできていて、その多くは六角柱です。1 つの側面から入り、1 つ飛ばした側面から出る光線は、\(60^\circ\) のくさびを通ったことになります。平らな端の面と側面を使う光線は、\(90^\circ\) のくさびを通っています。

試す：曲がりが最も小さくなるまで結晶を回し、次に揺れを数度まで下げて、輪が 2 つの明るい点に分かれるようすを見てください。

くさびは、光線が左右対称に通るときに光を最も小さく曲げます。このとき中では \(r=A/2\) で、曲がりは \(2\arcsin(n\sin\frac A2)-A\) です。氷では \(A=60^\circ\) で \(21.7^\circ\)、\(A=90^\circ\) で \(45.3^\circ\) になります。あらゆる向きの結晶は、これより大きいすべての角度へ光を送りますが、小さい角度へは決して送りません。そのため、くっきりした赤みのある内縁と、その内側の暗い空をもつ輪が現れます。

平らな板状の結晶は違うふるまいをします。落ち葉のように広い面を水平にして落ちるので、くさびとして働けるのは立った側面だけです。輪は薄れ、光は太陽の左右、太陽と同じ高さに集まります。これが幻日です。光は板を斜めに通り、屈折率が大きくなったのと同じ効果が出るので、太陽が高くなるほど幻日は輪から離れていきます。

空の図は描いたものではなく、計算したものです。光線を 1 本ずつ、角柱から出るまで追いかけています。板状の結晶で太陽が約 \(32^\circ\) より低いときには、太陽のずっと上に小さな明るい弧も現れます。わざと描いたのではありません。板の上面から入って側面から出た光で、環天頂アークといいます。""",
 [('Through a wedge of angle \\(A\\)','角 \\(A\\) のくさびを通る光',r"D=i+e-A"),
  ('Least bend','最小の曲がり',r"D_{\min}=2\arcsin\!\Bigl(n\sin\frac A2\Bigr)-A"),
  ('Light gets through only if','光が通り抜ける条件',r"n\sin\frac A2\le1"),
  ('Index for a slanting ray','斜めの光線に対する屈折率',r"n_h=\frac{\sqrt{n^2-\sin^2h}}{\cos h}")],
 r"Take red light in ice, \(n=1.3078\). For the \(60^\circ\) wedge, \(n\sin30^\circ=0.6539\) and \(\arcsin0.6539=40.84^\circ\), so \(D_{\min}=81.67^\circ-60^\circ=21.67^\circ\). For \(90^\circ\), \(n\sin45^\circ=0.9247\), \(\arcsin0.9247=67.63^\circ\), and \(D_{\min}=45.26^\circ\). For faces at \(120^\circ\), \(n\sin60^\circ=1.13>1\): no light gets through two neighboring sides.",
 r"氷の中の赤い光では \(n=1.3078\) です。\(60^\circ\) のくさびでは \(n\sin30^\circ=0.6539\)、\(\arcsin0.6539=40.84^\circ\) なので、\(D_{\min}=81.67^\circ-60^\circ=21.67^\circ\) です。\(90^\circ\) では \(n\sin45^\circ=0.9247\)、\(\arcsin0.9247=67.63^\circ\) で、\(D_{\min}=45.26^\circ\) です。\(120^\circ\) をなす隣り合う側面では \(n\sin60^\circ=1.13>1\) となり、光は通り抜けられません。",
 r"Never look at the Sun to find a halo: cover it with a building or your hand. The crystals here are perfect prisms, short ones for the random case and thin plates for the flat one. Real clouds mix shapes, sizes and wobbles, and long columns that float level add more arcs. The brightness is compressed so that faint and strong parts show together.",
 r"暈を探すときに太陽を直接見てはいけません。建物や手で太陽を隠してください。ここでの結晶は完全な角柱で、向きがばらばらの場合は短い柱、水平の場合は薄い板にしています。本物の雲ではいろいろな形、大きさ、揺れ方が混ざり、水平に浮かぶ長い柱はさらに別の弧を加えます。明るさは、弱い部分と強い部分が一緒に見えるように縮めてあります。",
 'Why is the inner edge of the ring red?','輪の内縁が赤いのはなぜですか？',
 r"Ice has its smallest refractive index for red light, so red has the smallest least bend and reaches closest to the Sun.",
 r"氷の屈折率は赤い光で最も小さいので、赤の最小の曲がりが最も小さく、太陽に最も近いところまで届くからです。",
 [['faces','Faces used','使う面',0,1,1,0,[['two sides, 60°','側面どうし 60°'],['top and side, 90°','上面と側面 90°']]],p('i',r'Angle of incidence \(i\) (°)',r'入射角 \(i\)（°）',5,89,.5,41),p('h','Height of the Sun (°)','太陽の高さ（°）',0,50,1,15),p('w','Wobble of the crystals (°; 90: every which way)','結晶の揺れ（°、90 はあらゆる向き）',1,90,1,90)])])
