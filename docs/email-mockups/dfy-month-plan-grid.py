import sys
out_dir = sys.argv[1]
logo = open('/private/tmp/claude-502/s/773703684203/scratchpad/logo.txt').read()
P = [("Mon 4 Jan","In Case We Haven't Met","Static","01"),("Wed 6 Jan","Is This the Year You Finally Buy a Home?","Carousel","05"),
("Fri 8 Jan","Come With Me to a Valuation","Reel","02"),("Mon 11 Jan","A Local's Guide to Surviving January","Carousel","03"),
("Wed 13 Jan","What I'd Tell Any Homeowner Thinking of Selling This Year","Carousel","04"),("Fri 15 Jan","What a Difference a Year Makes","Carousel","06"),
("Tue 19 Jan","What Working With Me Looks Like","Carousel","07"),("Thu 21 Jan","Before You Start House Hunting","Carousel","09"),
("Mon 25 Jan","January in Numbers","Static","10"),("Wed 27 Jan","If I Were Moving This Year…","Carousel","08")]
F="font-family:Verdana,Geneva,sans-serif;"
def cell(p, w, h, pad):
    d,t,k,img=p
    return f'''<td width="{w}" valign="top" style="width:{w}px;padding:{pad};"><div style="width:{w}px;height:{h}px;overflow:hidden;background:#eae5e1;"><img src="dfy-month-plan/{img}.jpg" alt="{t}" width="{w}" style="display:block;border:0;width:{w}px;height:auto;margin-top:{-int((w*1920/1080-h)/2) if img=='02' else 0}px;"></div></td>'''
def grid(rows, w, gap):
    h=int(w*1.25); html=''
    for r in rows:
        html+='<table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;"><tr>'
        for i,p in enumerate(r):
            html+=cell(p,w,h,f"0 {0 if i==len(r)-1 else gap}px {gap}px 0")
        html+='</tr></table>'
    return html
desk = grid([P[0:5],P[5:10]], 115, 6)
mob = grid([P[0:3],P[3:6],P[6:10]], 0, 0)  # placeholder
# phone: rows of 3,3,4 each the full width; 4-row uses smaller pictures
def mrow(r, w, gap):
    h=int(w*1.25); s='<table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;"><tr>'
    for i,p in enumerate(r): s+=cell(p,w,h,f"0 {0 if i==len(r)-1 else gap}px {gap}px 0")
    return s+'</tr></table>'
mob = mrow(P[0:3],109,8)+mrow(P[3:6],109,8)+mrow(P[6:10],79,8)
email=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>.dfy-m{{display:none;max-height:0;overflow:hidden;mso-hide:all}}
@media (max-width:520px){{.dfy-d{{display:none!important;max-height:0!important;overflow:hidden!important}}.dfy-m{{display:block!important;max-height:none!important;overflow:visible!important}}}}
body{{margin:0;background:#fff}}</style></head><body>
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#ffffff"><tr><td align="center">
<table role="presentation" width="632" border="0" cellpadding="0" cellspacing="0" style="width:100%;max-width:632px;">
<tr><td align="center" style="padding:28px 16px 40px;"><img src="{logo}" alt="The Marketing Experts" width="230" style="display:block;border:0;width:230px;max-width:100%;height:auto;"></td></tr>
<tr><td align="left" style="padding:8px 16px;">
<h1 style="{F}font-size:18px;line-height:1.3;font-weight:400;color:#371e28;margin:0 0 3px;">Your January Content Plan.</h1>
<p style="{F}font-size:10px;line-height:1.6;color:#7e6765;margin:0 0 18px;">Done For You · January 2027</p>
<p style="{F}font-size:12px;line-height:1.6;color:#371e28;margin:0 0 20px;">Hi Alex,</p>
<p style="{F}font-size:12px;line-height:1.6;color:#371e28;margin:0 0 20px;">Here's your content for January. These are the 10 posts from your Content Calendar that we'll be personalising for you, shown as they appear in the calendar.</p>
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin:0 0 22px;"><tr><td bgcolor="#eae5e1" style="background:#eae5e1;padding:12px 16px;{F}font-size:12px;color:#371e28;">
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td width="93" style="width:93px;padding:3px 12px 3px 0;color:#7e6765;{F}font-size:12px;">Posts</td><td style="padding:3px 0;{F}font-size:12px;">10</td></tr><tr><td style="padding:3px 12px 3px 0;color:#7e6765;{F}font-size:12px;">The mix</td><td style="padding:3px 0;{F}font-size:12px;">1 reel, 7 carousels and 2 static posts</td></tr></table></td></tr></table>
<div class="dfy-d">{desk}</div>
<!--[if !mso]><!--><div class="dfy-m">{mob}</div><!--<![endif]-->
<p style="{F}font-size:12px;line-height:1.6;color:#371e28;margin:14px 0 20px;">Over the coming weeks, our creative team will personalise your content using your photography, local knowledge and captions tailored to you and your business. Every Friday, we'll email you to let you know that your posts for the week ahead are ready to view in your Marketing Planner and Done For You area.</p>
<p style="{F}font-size:12px;line-height:1.6;color:#371e28;margin:0 0 20px;">We'll take care of scheduling and publishing, so there's nothing you need to do. If you'd like us to make a change, simply open the relevant post and select 'Notice something wrong?' to let our creative team know.</p>
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:4px 0 20px;"><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><td bgcolor="#371e28" style="background:#371e28;padding:8px 22px;"><a href="#" style="color:#f4f2f1;{F}font-size:10px;text-decoration:none;letter-spacing:1.6px;text-transform:uppercase;white-space:nowrap">View your Done For You area &rarr;</a></td></tr></table></td></tr></table>
<p style="{F}font-size:12px;line-height:1.6;color:#371e28;margin:0 0 20px;">The TMKE Team</p></td></tr>
<tr><td style="padding:0 16px;"><table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 0 24px;border-top:1px solid #eae5e1;{F}font-size:11px;line-height:1.6;color:#7e6765;">The Marketing Experts<br>themarketingexperts.co.uk<br>Questions? Reply to this email.</td></tr></table></td></tr>
</table></td></tr></table></body></html>'''
open(out_dir+'/dfy-month-plan-grid-email.html','w').write(email)
viewer='''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Plan email: laptop and phone</title><style>body{margin:0;padding:24px;background:#f4f2f1;font-family:Verdana,sans-serif;color:#371e28;font-size:12px}.row{display:flex;gap:32px;align-items:flex-start;justify-content:center}h2{font-weight:400;font-size:13px;margin:0 0 8px}iframe{border:0;background:#fff;box-shadow:0 1px 0 #eae5e1}</style></head><body><div class="row"><div><h2>Laptop: two rows of five</h2><iframe src="dfy-month-plan-grid-email.html" width="640" height="1180"></iframe></div><div><h2>Phone: rows of three, three and four</h2><iframe src="dfy-month-plan-grid-email.html" width="375" height="1440"></iframe></div></div></body></html>'''
open(out_dir+'/dfy-month-plan-grid.html','w').write(viewer)
