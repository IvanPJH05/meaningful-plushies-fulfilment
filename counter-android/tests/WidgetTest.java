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
    @Test public void digitsStayCentered() throws Exception {
        Context c=InstrumentationRegistry.getInstrumentation().getTargetContext();
        for(int[] size:new int[][]{{180,92},{180,210},{320,150},{430,110},{360,240}}) {
            for(int count:new int[]{7,1842,1000000}) {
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
                assertTrue(r.width()<w*.92f && r.height()<h*.39f);
                if(count==1842 && size[0]==320) {
                    layout.measure(View.MeasureSpec.makeMeasureSpec(w,View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(h,View.MeasureSpec.EXACTLY));
                    layout.layout(0,0,w,h);
                    Bitmap view=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);
                    layout.draw(new Canvas(view));
                    try(FileOutputStream stream=c.openFileOutput("preview.png",Context.MODE_PRIVATE)){
                        view.compress(Bitmap.CompressFormat.PNG,100,stream);
                    }
                }
            }
        }
    }
}
