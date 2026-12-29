package com.meaningfulplushies.counter;

import android.content.Context;
import android.graphics.*;
import android.view.View;
import android.widget.*;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.io.FileOutputStream;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class WidgetTest {
    @Test public void goalsDoubleOnContact() throws Exception {
        int[] sales={0,1,1999,2000,2001,3999,4000,6000,7999,8000,15999,16000,65000,Integer.MAX_VALUE};
        long[] goals={2000,2000,2000,4000,4000,4000,8000,8000,8000,16000,16000,32000,128000,4194304000L};
        for(int i=0;i<sales.length;i++)assertEquals(goals[i],Store.nextGoal(sales[i],2000));
        assertEquals(4000L,Store.nextGoal(1999,4000));
        assertEquals(8000L,Store.nextGoal(3999,8000));
        assertEquals(16000L,Store.nextGoal(8200,4000));
        assertEquals("4,194,304,000",Store.fmt(Store.nextGoal(Integer.MAX_VALUE,2000)));
    }
    @Test public void digitsStayCentered() throws Exception {
        Context c=InstrumentationRegistry.getInstrumentation().getTargetContext();
        c.getSharedPreferences("display",0).edit().clear().commit();
        assertEquals("The wordmark uses Grandstander Black",900,Face.brand(c).getWeight());
        assertFalse(java.util.Arrays.asList(c.getAssets().list("")).contains("wordmark.webp"));
        for(boolean enabled:new boolean[]{false,true}) {
        Store.showGoal(c,enabled);
        for(int[] size:new int[][]{{180,92},{180,210},{320,150},{430,110},{360,240}}) {
            for(int count:new int[]{7,1482,2000,4000,1000000}) {
                Store.Data d=new Store.Data("{\"total\":"+count+",\"today\":3,\"month\":5,\"checked\":\"2026-12-30T01:12:30Z\"}");
                Bitmap image=Face.render(c,size[0],size[1],d,false,false);
                RemoteViews views=new RemoteViews(c.getPackageName(),R.layout.widget);
                views.setImageViewBitmap(R.id.board,image);
                View layout=views.apply(c,new FrameLayout(c));
                ImageView center=layout.findViewById(R.id.board);
                assertEquals(ImageView.ScaleType.FIT_CENTER,center.getScaleType());
                int w=image.getWidth(), h=image.getHeight();
                Rect r=new Rect();
                for(int y=0;y<h;y++) for(int x=0;x<w;x++)
                    if(image.getPixel(x,y)==0xff294865)r.union(x,y,x+1,y+1);
                assertFalse("Empty count",r.isEmpty());
                assertEquals(w/2f,r.exactCenterX(),3f);
                assertEquals(h/2f,r.exactCenterY(),3f);
                assertTrue(r.width()<w*.92f && r.height()<h*.46f);
                float unit=Math.min(size[1],size[0]*.86f);
                float scale=w/(float)size[0];
                int barY=Math.round((size[1]*.5f+unit*.341f)*scale);
                if(enabled) {
                    int filled=0,empty=0;
                    for(int x=0;x<w;x++){
                        int pixel=image.getPixel(x,barY);
                        if(pixel==0xff68869a)filled++;
                        if(pixel==0xffe5ebee)empty++;
                    }
                    assertTrue(filled+empty>w*.24f);
                    assertEquals(d.progress(),filled/(double)(filled+empty),.025);
                }
                if(enabled && count==1482 && size[0]==320) {
                    layout.measure(View.MeasureSpec.makeMeasureSpec(w,View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(h,View.MeasureSpec.EXACTLY));
                    layout.layout(0,0,w,h);
                    Bitmap view=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);
                    layout.draw(new Canvas(view));
                    assertEquals(Color.WHITE,view.getPixel(w/2,h/32));
                    try(FileOutputStream stream=c.openFileOutput("preview.png",Context.MODE_PRIVATE)){
                        view.compress(Bitmap.CompressFormat.PNG,100,stream);
                    }
                }
            }
        }
        }
    }

    private Store.Data sample() throws Exception {
        return new Store.Data("{\"total\":1482,\"today\":12,\"month\":264,\"checked\":\"2026-12-30T01:12:30Z\"}");
    }
    @Test public void preferencesStayLocalAndMigrate() throws Exception {
        Context c=InstrumentationRegistry.getInstrumentation().getTargetContext();
        c.getSharedPreferences("display",0).edit().clear().commit();
        Store.showGoal(c,false);
        Style p=Style.load(c,0);
        assertFalse(p.hasGoal());
        p.palette(3);p.opacity=75;p.scale=140;p.choose(Style.TODAY);
        p.save(c,11,false);
        assertEquals(p.encode(),Style.load(c,11).encode());
        assertEquals(Style.TOTAL,Style.load(c,12).main);
        Style other=new Style();other.choose(Style.MONTH);other.save(c,0,false);
        assertEquals(Style.MONTH,Style.load(c,12).main);
        assertEquals(Style.TODAY,Style.load(c,11).main);
        new CounterWidget().onDeleted(c,new int[]{11});
        assertEquals(Style.MONTH,Style.load(c,11).main);
        p.save(c,12,false);other.save(c,0,true);
        assertFalse(Style.individual(c,12));
        assertEquals(Style.MONTH,Style.load(c,12).main);
        c.getSharedPreferences("display",0).edit().clear().commit();
    }
    @Test public void customMetricsColoursAndSizes() throws Exception {
        Context c=InstrumentationRegistry.getInstrumentation().getTargetContext();
        Style s=new Style();Store.Data d=sample();
        long[] vals={1482,12,264,518};
        String[] captions={"Goal 2,000","518 to go","74%",""};
        for(int i=0;i<4;i++){
            s.choose(i);s.caption=i;s.palette(i);
            assertEquals(vals[i],s.value(d));assertEquals(captions[i],s.goalText(d));
            Face.render(c,300,128,d,false,false,s);
        }
        s.minimal();s.choose(Style.TOTAL);s.colors[1]=0xffe45642;
        s.colors[0]=0xff171526;
        assertFalse(s.hasGoal());assertEquals(0,s.details(d).length);
        for(int[] size:new int[][]{{110,52},{165,220},{352,164},{488,205}}){
            int previous=0;
            for(int percent:new int[]{60,100,150}){
                s.scale=percent;Bitmap b=Face.render(c,size[0],size[1],d,false,false,s);
                int w=b.getWidth(),h=b.getHeight();
                assertEquals(s.colors[0],b.getPixel(w/2,h/28));
                Rect ink=new Rect();
                for(int y=0;y<h;y++)for(int x=0;x<w;x++)
                    if(b.getPixel(x,y)==s.colors[1])ink.union(x,y,x+1,y+1);
                assertTrue(ink.height()>=previous-2);previous=ink.height();
                assertTrue(ink.width()>0&&ink.width()<w*.93f);
                assertEquals(w/2f,ink.exactCenterX(),3.5f);
                assertEquals(h/2f,ink.exactCenterY(),3.5f);
            }
        }
        s.opacity=0;
        Bitmap b=Face.render(c,330,160,d,false,false,s);
        assertEquals(0,Color.alpha(b.getPixel(b.getWidth()/2,4)));
        assertEquals(0,Color.alpha(b.getPixel(3,3)));
        assertFalse(Face.shortcut(330,160,s));
        s.reload=true;
        assertFalse(Face.shortcut(110,52,s));assertTrue(Face.shortcut(330,160,s));
        for(boolean reload:new boolean[]{false,true}){
            s.reload=reload;
            RemoteViews rv=CounterWidget.views(c,3,330,160,d,false,false,s);
            View v=rv.apply(c,new FrameLayout(c));
            assertEquals(reload?View.VISIBLE:View.GONE,v.findViewById(R.id.reload).getVisibility());
        }
    }
    private static View named(View view,String title){
        if(view instanceof TextView && title.contentEquals(((TextView)view).getText()))return view;
        if(view instanceof android.view.ViewGroup){
            android.view.ViewGroup parent=(android.view.ViewGroup)view;
            for(int i=0;i<parent.getChildCount();i++){
                View candidate=named(parent.getChildAt(i),title);if(candidate!=null)return candidate;
            }
        }
        return null;
    }
    @Test public void editorSavesOnlyOnRequest() throws Exception {
        android.app.Instrumentation inst=InstrumentationRegistry.getInstrumentation();
        Context c=inst.getTargetContext();
        c.getSharedPreferences("display",0).edit().clear().commit();
        android.content.Intent intent=new android.content.Intent(c,CustomiseActivity.class)
            .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
        android.app.Activity activity=inst.startActivitySync(intent);
        inst.waitForIdleSync();
        inst.runOnMainSync(()->{
            View decor=activity.getWindow().getDecorView();
            named(decor,"Today").performClick();
            named(decor,"Number only").performClick();
            named(decor,"Colours").performClick();
            named(decor,"Night").performClick();
        });
        inst.waitForIdleSync();
        inst.runOnMainSync(()->{
            View decor=activity.getWindow().getDecorView();
            Bitmap b=Bitmap.createBitmap(decor.getWidth(),decor.getHeight(),Bitmap.Config.ARGB_8888);
            decor.draw(new Canvas(b));
            try(FileOutputStream stream=c.openFileOutput("editor.png",Context.MODE_PRIVATE)){
                b.compress(Bitmap.CompressFormat.PNG,100,stream);
            }catch(Exception e){throw new RuntimeException(e);}
            named(decor,"Size").performClick();
            named(decor,"Small").performClick();
            assertEquals(Style.TOTAL,Style.load(c,0).main);
            named(decor,"Save").performClick();
        });
        inst.waitForIdleSync();
        Style s=Style.load(c,0);
        assertEquals(Style.TODAY,s.main);assertFalse(s.hasGoal());assertFalse(s.reload);
        assertArrayEquals(Style.PALETTES[3],s.colors);
        android.app.Activity edit=inst.startActivitySync(intent);
        inst.waitForIdleSync();
        inst.runOnMainSync(()->{
            View decor=edit.getWindow().getDecorView();
            named(decor,"Reset to brand design").performClick();named(decor,"Cancel").performClick();
        });
        inst.waitForIdleSync();assertEquals(s.encode(),Style.load(c,0).encode());
        c.getSharedPreferences("display",0).edit().clear().commit();
    }
}
