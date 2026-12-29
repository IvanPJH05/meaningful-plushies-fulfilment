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
}
