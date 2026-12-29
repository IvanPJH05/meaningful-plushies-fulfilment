package com.meaningfulplushies.counter;

import android.content.Context;
import android.graphics.*;

final class Face {
    private static Typeface brand, label;

    static synchronized Typeface brand(Context c) {
        if (brand==null) {
            brand=Typeface.createFromAsset(c.getAssets(),"Grandstander-Black.ttf");
            label=Typeface.createFromAsset(c.getAssets(),"Grandstander.ttf");
        }
        return brand;
    }
    // Align visible ink in both axes, including punctuation. Font metrics have
    // unequal ascender/descender space and can leave digits visibly off-center.
    private static void centered(Canvas canvas, Paint paint, String value,
            float cx,float cy,float width,float height) {
        paint.setTextSize(160);
        Rect r=new Rect();
        paint.getTextBounds(value,0,value.length(),r);
        float factor=Math.min(width/Math.max(1,r.width()),height/Math.max(1,r.height()));
        paint.setTextSize(160*factor);
        paint.getTextBounds(value,0,value.length(),r);
        canvas.drawText(value,cx-r.exactCenterX(),cy-r.exactCenterY(),paint);
    }

    private static void heart(Canvas canvas,Paint paint,float x,float y,float size){
        canvas.save();
        canvas.translate(x,y);
        canvas.scale(size,size);
        Path p=new Path();
        p.moveTo(0,.46f);
        p.cubicTo(-.14f,.33f,-.5f,.07f,-.5f,-.18f);
        p.cubicTo(-.5f,-.48f,-.15f,-.56f,0,-.31f);
        p.cubicTo(.15f,-.56f,.5f,-.48f,.5f,-.18f);
        p.cubicTo(.5f,.07f,.14f,.33f,0,.46f);
        canvas.drawPath(p,paint);
        canvas.restore();
    }
    private static void stats(Canvas canvas,Paint p,float x,float y,float unit,float w,
            String[] parts, Style s,boolean top,boolean shortcut) {
        float available=Math.min(w*.88f,top&&shortcut?w-60f:w);
        if(parts.length==0)return;
        p.setColor(s.colors[2]);
        if(parts.length==1) {
            centered(canvas,p,parts[0],x,y,available,Math.min(15f,unit*.092f));
            return;
        }
        p.setTextSize(Math.min(20f,Math.max(9f,unit*.104f)));
        float needed=(parts.length-1)*p.getTextSize()*2.25f;
        for(String text:parts)needed+=p.measureText(text);
        p.setTextSize(p.getTextSize()*Math.min(1,available/needed));
        float gap=p.getTextSize()*1.125f;
        float width=(parts.length-1)*gap*2;
        for(String text:parts)width+=p.measureText(text);
        float left=x-width/2,base=y-(p.ascent()+p.descent())/2;
        for(int i=0;i<parts.length;i++){
            if(i>0){
                p.setColor(s.colors[3]);
                heart(canvas,p,left+gap,y,gap*.72f);
                left+=gap*2;
            }
            p.setColor(s.colors[2]);
            canvas.drawText(parts[i],left,base,p);
            left+=p.measureText(parts[i]);
        }
    }
    private static void progress(Canvas canvas,Paint p,float x,float y,float unit,float w,Store.Data d,Style s){
        float span=Math.min(w*.83f,unit*2.38f);
        float start=x-span/2,end=x+span/2;
        String goal=s.goalText(d);
        p.setColor(s.colors[2]);
        if(!s.bar){
            centered(canvas,p,goal,x,y,span,Math.min(15f,unit*.092f));return;
        }
        p.setTextSize(Math.min(Math.min(19f,w*.065f),Math.max(10f,unit*.101f)));
        if(!goal.isEmpty())p.setTextSize(p.getTextSize()*Math.min(1,span*.53f/p.measureText(goal)));
        float goalX=end-p.measureText(goal);
        float barEnd=goal.isEmpty()?end:goalX-p.getTextSize()*.79f;
        float radius=Math.min(5.5f,Math.max(1.7f,unit*.029f));
        if(s.colors[0]==Color.WHITE&&s.colors[3]==0xff68869a&&s.opacity==100)p.setColor(0xffe5ebee);
        else {p.setColor(s.colors[3]);p.setAlpha(52);}
        canvas.drawRoundRect(start,y-radius,barEnd,y+radius,radius,radius,p);
        if(d.total>0){
            float fill=(float)((barEnd-start)*d.progress());
            float r=Math.min(radius,fill*.5f);
            p.setColor(s.colors[3]);
            canvas.drawRoundRect(start,y-radius,start+fill,y+radius,r,r,p);
        }
        p.setColor(s.colors[2]);
        canvas.drawText(goal,goalX,y-(p.descent()+p.ascent())/2,p);
    }
    static boolean shortcut(int width,int height,Style s){
        return s.reload&&width>=155&&height>=80;
    }
    static Bitmap render(Context context,int width,int height,Store.Data d,boolean offline,boolean busy) {
        return render(context,width,height,d,offline,busy,Style.load(context,0));
    }
    static Bitmap render(Context context,int width,int height,Store.Data d,boolean offline,boolean busy,Style s) {
        brand(context);
        float w=Math.max(70,width),h=Math.max(48,height);
        float density=Math.min(3.5f,Math.min(1240f/w,Math.min(920f/h,(float)Math.sqrt(390000/(w*h)))));
        Bitmap b=Bitmap.createBitmap(Math.max(1,Math.round(w*density)),Math.max(1,Math.round(h*density)),Bitmap.Config.ARGB_8888);
        Canvas canvas=new Canvas(b);
        canvas.scale(density,density);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG|Paint.SUBPIXEL_TEXT_FLAG);
        float x=w/2,y=h/2,unit=Math.min(h,w*.86f);
        float radius=Math.min(24f,unit*.22f);
        p.setColor(s.colors[0]);p.setAlpha(Math.round(s.opacity*2.55f));
        canvas.drawRoundRect(0,0,w,h,radius,radius,p);
        boolean shortcut=d!=null&&shortcut(width,height,s);
        boolean withGoal=d!=null&&s.hasGoal();
        String[] info;
        if(d==null)info=new String[]{"Tap to open"};
        else if(offline||busy)info=new String[]{busy?"Refreshing…":"Offline · "+d.checked()};
        else info=s.details(d);
        p.setColor(s.colors[1]);p.setTypeface(brand);
        if(d!=null) {
            // The digit ink stays centred even if one or both detail rows are hidden.
            float cap=withGoal||info.length>0?.536f:.84f;
            float target=unit*Math.min(cap,.427f*s.scale/100f);
            float margin=shortcut && y-target/2<32 ? 62f : w*.12f;
            centered(canvas,p,Store.fmt(s.value(d)),x,y,Math.min(w-margin,unit*2.48f*s.scale/100f),target);
        } else centered(canvas,p,"Sign in",x,y,w*.69f,unit*.233f);
        p.setTypeface(label);
        float extra=Math.max(0,s.scale-100)*.00085f;
        stats(canvas,p,x,y+(withGoal?-1:1)*unit*(.345f+extra),unit,w,info,s,withGoal,shortcut);
        if(withGoal)progress(canvas,p,x,y+unit*(.341f+extra),unit,w,d,s);
        if(shortcut){
            android.graphics.drawable.Drawable refresh=context.getDrawable(R.drawable.refresh).mutate();
            refresh.setTint(s.colors[3]);
            refresh.setBounds((int)w-29,11,(int)w-11,29);
            refresh.draw(canvas);
        }
        return b;
    }
}
