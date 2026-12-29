package com.meaningfulplushies.counter;

import android.content.Context;
import android.graphics.*;
import java.io.InputStream;

final class Face {
    private static final int INK=0xff294865, SLATE=0xff526e83, BLUE=0xff68869a, TRACK=0xffe5ebee;
    private static Bitmap logo;
    private static Typeface brand, label;

    static synchronized Typeface brand(Context c) {
        if (brand==null) {
            brand=Typeface.createFromAsset(c.getAssets(),"Jingleberry.otf");
            label=Typeface.createFromAsset(c.getAssets(),"Grandstander.ttf");
            try(InputStream in=c.getAssets().open("wordmark.webp")){
                logo=BitmapFactory.decodeStream(in);
            } catch(Exception ignored) {}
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
    private static void progress(Canvas canvas,Paint p,float x,float y,float unit,float w,
            Store.Data d,boolean offline,boolean busy) {
        float span=Math.min(w*.83f,unit*2.32f);
        float start=x-span/2,end=x+span/2;
        float middle=y+unit*.245f,radius=Math.max(2f,Math.min(5f,unit*.025f));
        RectF track=new RectF(start,middle-radius,end,middle+radius);
        p.setColor(TRACK);
        canvas.drawRoundRect(track,radius,radius,p);
        if(d.total>0){
            float fill=(float)(span*d.progress());
            float r=Math.min(radius,fill*.5f);
            p.setColor(BLUE);
            canvas.drawRoundRect(new RectF(start,track.top,start+fill,track.bottom),r,r,p);
        }
        String left=busy?"Refreshing…":offline?"Offline":d.todayLabel();
        String month=busy||offline?"":d.monthLabel();
        String goal=d.goalLabel();
        p.setTextSize(Math.min(18f,Math.max(10.5f,unit*.089f)));
        boolean both=!month.isEmpty();
        float width=p.measureText(left)+p.measureText(goal)+p.getTextSize()*1.2f;
        float all=width+(both?p.measureText(month)+p.getTextSize()*2.1f:0);
        if(all>span && span/all<.89f)both=false;
        float fit=Math.min(1,span/(both?all:width));
        p.setTextSize(p.getTextSize()*fit);
        float textY=y+unit*.363f;
        float base=textY-(p.descent()+p.ascent())/2;
        p.setColor(SLATE);
        canvas.drawText(left,start,base,p);
        canvas.drawText(goal,end-p.measureText(goal),base,p);
        if(both){
            float gap=p.getTextSize()*1.05f;
            float marker=start+p.measureText(left)+gap;
            canvas.drawText(month,marker+gap,base,p);
            heart(canvas,p,marker,textY,gap*.74f);
        }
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
        boolean tiny=h<102 || w<166;
        float markW=Math.min(w-78,unit*(tiny?1.10f:.94f));
        if(logo!=null && markW>55) {
            float logoY=y-unit*.326f;
            float halfH=markW*logo.getHeight()/(2f*logo.getWidth());
            canvas.drawBitmap(logo,null,new RectF(x-markW/2,logoY-halfH,x+markW/2,logoY+halfH),p);
        } else heart(canvas,p,x,y-.324f*unit,unit*.109f);

        p.setColor(INK);
        p.setTypeface(brand);
        if(d!=null) {
            String value=Store.fmt(d.total);
            centered(canvas,p,value,x,y,Math.min(w*.86f,unit*2.52f),unit*.346f);
        } else centered(canvas,p,"Sign in",x,y,w*.69f,unit*.233f);
        p.setTypeface(label);
        p.setColor(SLATE);
        if(d!=null && Store.showGoal(context)) {
            progress(canvas,p,x,y,unit,w,d,offline,busy);
            return b;
        }
        float footer=y+unit*.331f;
        if(busy || offline || d==null || tiny) {
            String text=busy?"Refreshing…":d==null?"Tap to open":offline?"Offline · "+d.checked():"Plushies sold";
            centered(canvas,p,text,x,footer,w*.84f,unit*(tiny?.114f:.083f));
        } else {
            // Center the secondary line separately. It never shifts the count.
            String left=d.todayLabel(),right=d.monthLabel();
            p.setTextSize(Math.min(unit*.101f,w*.056f));
            float gap=p.getTextSize()*.82f;
            float factor=Math.min(1,w*.86f/(p.measureText(left+right)+gap*3));
            p.setTextSize(p.getTextSize()*factor);gap*=factor;
            float baseline=footer-(p.ascent()+p.descent())/2;
            float middle=x+(p.measureText(left)-p.measureText(right))/2;
            canvas.drawText(left,middle-1.5f*gap-p.measureText(left),baseline,p);
            canvas.drawText(right,middle+1.5f*gap,baseline,p);
            heart(canvas,p,middle,footer,gap);
        }
        return b;
    }
}
