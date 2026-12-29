package com.meaningfulplushies.counter;

import android.content.Context;
import android.graphics.*;

final class Face {
    private static final int INK=0xff294865, SLATE=0xff526e83, BLUE=0xff68869a, TRACK=0xffe5ebee;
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
        paint.setColor(BLUE);
        canvas.drawPath(p,paint);
        canvas.restore();
    }
    // Share the brand typeface across every total. The smaller text stays
    // in Grandstander Bold, with room for the refresh button on narrow widgets.
    private static void stats(Canvas canvas,Paint p,float x,float y,float unit,float w,
            Store.Data d,boolean offline,boolean busy,boolean top) {
        p.setColor(SLATE);
        float available=top?Math.min(w*.84f,w-72f):w*.84f;
        if(offline || busy || d==null) {
            String message=busy?"Refreshing…":d==null?"Tap to open":"Offline · "+d.checked();
            centered(canvas,p,message,x,y,available,Math.min(15f,unit*.092f));
            return;
        }
        String left=d.todayLabel(),right=d.monthLabel();
        p.setTextSize(Math.min(20f,Math.max(11.5f,unit*.104f)));
        float needed=p.measureText(left)+p.measureText(right)+p.getTextSize()*2.46f;
        if(available<needed*.78f){
            centered(canvas,p,left,x,y,available,Math.min(14f,unit*.098f));
            return;
        }
        p.setTextSize(p.getTextSize()*Math.min(1f,available/needed));
        float gap=p.getTextSize()*1.23f;
        float base=y-(p.ascent()+p.descent())/2;
        float mid=x+(p.measureText(left)-p.measureText(right))/2;
        canvas.drawText(left,mid-gap-p.measureText(left),base,p);
        canvas.drawText(right,mid+gap,base,p);
        heart(canvas,p,mid,y,gap*.68f);
    }

    static float goalSize(float unit,float w) {
        return Math.min(Math.min(19f,w*.062f),Math.max(11f,unit*.101f));
    }
    private static void progress(Canvas canvas,Paint p,float x,float y,float unit,float w,Store.Data d){
        float span=Math.min(w*.83f,unit*2.38f);
        float start=x-span/2,end=x+span/2;
        String goal=d.goalLabel();
        p.setTextSize(goalSize(unit,w));
        p.setTextSize(p.getTextSize()*Math.min(1,span*.53f/p.measureText(goal)));
        float goalX=end-p.measureText(goal);
        float barEnd=goalX-p.getTextSize()*.79f;
        float radius=Math.min(5.5f,Math.max(2.5f,unit*.029f));
        p.setColor(TRACK);
        canvas.drawRoundRect(start,y-radius,barEnd,y+radius,radius,radius,p);
        if(d.total>0){
            float fill=(float)((barEnd-start)*d.progress());
            float r=Math.min(radius,fill*.5f);
            p.setColor(BLUE);
            canvas.drawRoundRect(start,y-radius,start+fill,y+radius,r,r,p);
        }
        p.setColor(SLATE);
        canvas.drawText(goal,goalX,y-(p.descent()+p.ascent())/2,p);
    }
    static Bitmap render(Context context,int width,int height,Store.Data d,boolean offline,boolean busy) {
        brand(context);
        float w=Math.max(110,width),h=Math.max(64,height);
        // Fit to the launcher's aspect ratio with a bounded bitmap allocation.
        float density=Math.min(3.5f,Math.min(1240f/w,Math.min(920f/h,(float)Math.sqrt(390000/(w*h)))));
        Bitmap b=Bitmap.createBitmap(Math.round(w*density),Math.round(h*density),Bitmap.Config.ARGB_8888);
        Canvas canvas=new Canvas(b);
        canvas.scale(density,density);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG|Paint.SUBPIXEL_TEXT_FLAG);
        float x=w/2,y=h/2,unit=Math.min(h,w*.86f);
        boolean withGoal=d!=null && Store.showGoal(context);
        p.setColor(INK);
        p.setTypeface(brand);
        if(d!=null) {
            float margin=h<122 ? 65f : w*.14f;
            centered(canvas,p,Store.fmt(d.total),x,y,Math.min(w-margin,unit*2.48f),unit*.427f);
        } else centered(canvas,p,"Sign in",x,y,w*.69f,unit*.233f);
        p.setTypeface(label);
        if(withGoal) {
            stats(canvas,p,x,y-unit*.345f,unit,w,d,offline,busy,true);
            progress(canvas,p,x,y+unit*.341f,unit,w,d);
        } else stats(canvas,p,x,y+unit*.34f,unit,w,d,offline,busy,false);
        return b;
    }
}
