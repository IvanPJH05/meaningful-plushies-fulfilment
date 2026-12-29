package com.meaningfulplushies.counter;
import android.graphics.*;

final class Face {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Canvas c;
    private static final int INK=0xff2a4a65, GREY=0xff506f84, PINK=0xffe77e83;
    private Face(Canvas c){this.c=c;}
    private void text(String t,float x,float y,float size,int color,boolean bold,Paint.Align align){
        p.setColor(color); p.setTextSize(size); p.setTextAlign(align);
        p.setTypeface(Typeface.create("sans-serif",bold?Typeface.BOLD:Typeface.NORMAL));
        c.drawText(t,x,y-(p.ascent()+p.descent())*.5f,p);
    }
    private void rect(float x,float y,float w,float h,float r,int color){
        p.setColor(color); c.drawRoundRect(x,y,x+w,y+h,r,r,p);
    }
    static Bitmap render(int w,int h,Store.Data d,boolean offline,boolean busy){
        int pixels=Math.min(880,Math.max(420,w*2));
        int height=Math.min(620,Math.max(160,Math.round((float)pixels*h/w)));
        Bitmap b=Bitmap.createBitmap(pixels,height,Bitmap.Config.ARGB_8888);
        Canvas c=new Canvas(b);
        c.scale(pixels/340f,height/158f);
        new Face(c).paint(d,offline,busy);
        return b;
    }
    private void paint(Store.Data d,boolean offline,boolean busy){
        p.setShader(new LinearGradient(0,0,310,168,new int[]{0xffd9eef9,0xfffffcf4,0xffffe7e2},null,Shader.TileMode.CLAMP));
        c.drawRoundRect(0,0,340,158,22,22,p);p.setShader(null);
        text("♥",18,19,17,PINK,true,Paint.Align.LEFT);
        text("Meaningful Plushies",37,19,14,INK,true,Paint.Align.LEFT);
        text(busy?"···":"↻",316,18,22,INK,true,Paint.Align.CENTER);
        if(d==null){
            text("Plushies sold",170,74,27,INK,true,Paint.Align.CENTER);
            text(busy?"Updating…":"Tap to sign in as admin",170,108,15,GREY,false,Paint.Align.CENTER);
            return;
        }
        String digits=Store.fmt(d.total);
        float size=Math.min(40,164f/(digits.length()*.95f));
        float x=16,y=39;
        for(char digit:digits.toCharArray()){
            if(digit==','){text(",",x+size*.105f,y+30,size*.65f,INK,true,Paint.Align.CENTER);x+=size*.31f;continue;}
            float cw=size*.86f;
            rect(x,y+2,cw,49,6,0xff1d374c);
            rect(x,y,cw,49,6,INK);
            text(Character.toString(digit),x+cw*.5f,y+24,size,0xfffffcf3,true,Paint.Align.CENTER);
            rect(x,y+24,cw,1,0,0x77304e69);
            x+=size*.95f;
        }
        text("PLUSHIES SOLD",17,104,10.5f,GREY,true,Paint.Align.LEFT);
        text(d.todayLabel(),202,54,15,INK,true,Paint.Align.LEFT);
        text(d.monthLabel(),202,78,14,GREY,false,Paint.Align.LEFT);
        text((offline?"Offline · ":"")+ d.checked(),17,137,offline?10.5f:11.5f,GREY,false,Paint.Align.LEFT);
        text("Goal "+Store.fmt(d.goal()),322,137,12,INK,true,Paint.Align.RIGHT);
        rect(17,116,305,5,3,0xffd1e0e6);
        float progress=305f*d.total/d.goal();
        rect(17,116,progress,5,3,PINK);
        p.setColor(PINK);c.drawCircle(17+progress,118.5f,4.2f,p);
    }
}
