package com.meaningfulplushies.counter;

import android.app.*;
import android.appwidget.AppWidgetManager;
import android.content.res.ColorStateList;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.text.*;
import android.view.*;
import android.widget.*;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.function.*;

public final class CustomiseActivity extends Activity {
    static final int INK=0xff294865, SLATE=0xff526e83, BLUE=0xff68869a,
        LINE=0xffd9e4eb, MIST=0xffe5ebee, PALE=0xfff3f7fa, WHITE=Color.WHITE;
    private Style draft;
    private int widgetId,tab,format;
    private boolean all,sample;
    private Store.Data data;
    private ImageView preview;
    private TextView summary;
    private LinearLayout body,tabs;
    private ScrollView scroll;
    private int[] actual;
    private final Runnable refreshPreview=()->preview();
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private GradientDrawable shape(int color,int r,int outline){
        GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(r));
        if(outline!=0)d.setStroke(dp(1),outline);return d;
    }
    private LinearLayout box(boolean row){
        LinearLayout b=new LinearLayout(this);
        b.setOrientation(row?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);
        b.setGravity(row?Gravity.CENTER_VERTICAL:Gravity.START);
        return b;
    }
    private <T extends View>T add(LinearLayout group,T v,int h,int gap){
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,h<0?h:dp(h));
        p.topMargin=dp(gap);group.addView(v,p);return v;
    }
    private void flex(LinearLayout line,View v,int height,int gap){
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,height<0?height:dp(height),1f);
        lp.setMarginStart(dp(gap));line.addView(v,lp);
    }
    private TextView text(String value,int sp,int color,boolean bold){
        TextView t=new TextView(this);t.setText(value);t.setTextSize(sp);t.setTextColor(color);
        t.setTypeface(Typeface.create("sans-serif",bold?Typeface.BOLD:Typeface.NORMAL));
        t.setGravity(Gravity.CENTER_VERTICAL);return t;
    }
    private Button action(String title,boolean selected, Runnable r){
        Button b=new Button(this);b.setAllCaps(false);b.setText(title);b.setTextSize(14);
        b.setTypeface(Typeface.DEFAULT_BOLD);b.setGravity(Gravity.CENTER);
        b.setPadding(dp(4),dp(5),dp(4),dp(5));b.setMinHeight(dp(46));b.setMinWidth(0);
        b.setMinimumWidth(0);b.setTextColor(selected?WHITE:INK);b.setSelected(selected);
        b.setBackground(shape(selected?INK:PALE,14,selected?0:LINE));
        b.setOnClickListener(v->r.run());return b;
    }
    private TextView note(String value){
        TextView t=add(body,text(value,14,SLATE,false),-2,9);t.setLineSpacing(dp(2),1);return t;
    }
    private void heading(String value){
        add(body,text(value,17,INK,true),-2,19);
    }
    private void choices(LinearLayout parent,String[] labels,int current,int cols,IntConsumer select){
        LinearLayout row=null;
        for(int i=0;i<labels.length;i++){
            int pos=i;
            if(i%cols==0)row=add(parent,box(true),-2,7);
            Button b=action(labels[i],current==i,()->select.accept(pos));
            if(cols>=4)b.setTextSize(13);
            flex(row,b,-2,i%cols==0?0:5);
        }
    }
    private void toggle(String txt,boolean on,Consumer<Boolean> change){
        Switch t=new Switch(this);t.setText(txt);t.setChecked(on);t.setTextSize(16);
        t.setMinHeight(dp(51));t.setTextColor(INK);t.setSwitchPadding(dp(10));
        t.setThumbTintList(new ColorStateList(new int[][]{{android.R.attr.state_checked},{}},new int[]{INK,SLATE}));
        t.setTrackTintList(new ColorStateList(new int[][]{{android.R.attr.state_checked},{}},new int[]{0xffb4ccda,MIST}));
        t.setOnCheckedChangeListener((button,checked)->{change.accept(checked);schedulePreview();});
        add(body,t,-2,1);
    }
    private SeekBar seek(LinearLayout parent,int max,int value,IntConsumer setter){
        SeekBar b=new SeekBar(this);b.setMax(max);b.setProgress(value);
        b.setThumbTintList(ColorStateList.valueOf(INK));b.setProgressTintList(ColorStateList.valueOf(BLUE));
        b.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
            public void onProgressChanged(SeekBar view,int v,boolean user){if(user)setter.accept(v);}
            public void onStartTrackingTouch(SeekBar v){}
            public void onStopTrackingTouch(SeekBar v){}
        });
        add(parent,b,44,0);return b;
    }
    private void slider(String name,int min,int max,int current,IntConsumer setter){
        TextView label=add(body,text(name+"   "+current+"%",16,INK,true),-2,18);
        SeekBar b=seek(body,(max-min)/5,(current-min)/5,i->{
            int percent=min+i*5;label.setText(name+"   "+percent+"%");setter.accept(percent);schedulePreview();
        });
        b.setContentDescription(name);
    }
    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        getWindow().setStatusBarColor(WHITE);getWindow().setNavigationBarColor(WHITE);
        widgetId=CounterWidget.validId(this,getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,0));
        actual=CounterWidget.size(this,widgetId);
        draft=state==null?Style.load(this,widgetId):Style.decode(state.getString("draft"),true);
        if(state!=null){tab=state.getInt("tab");format=state.getInt("format");all=state.getBoolean("all");}
        LinearLayout root=box(false);root.setBackgroundColor(WHITE);
        root.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;
        });
        LinearLayout top=add(root,box(true),-2,0);
        top.setPadding(dp(12),dp(8),dp(12),dp(6));
        top.addView(action("Cancel",false,this::finish),dp(72),dp(46));
        TextView title=text("Customise",21,INK,true);title.setTypeface(Face.brand(this));
        title.setGravity(Gravity.CENTER);flex(top,title,-2,0);
        top.addView(action("Save",true,this::save),dp(72),dp(46));
        int high=getResources().getConfiguration().screenHeightDp;
        boolean compact=high<510;
        LinearLayout frame=box(false);
        frame.setBackground(shape(0xffd7e2e9,22,0));frame.setPadding(dp(12),dp(10),dp(12),dp(8));
        preview=add(frame,new ImageView(this),compact?103:Math.min(169,Math.max(106,high/5)),0);
        preview.setScaleType(ImageView.ScaleType.FIT_CENTER);
        summary=add(frame,text("",12,INK,false),-2,6);summary.setGravity(Gravity.CENTER);
        scroll=new ScrollView(this);scroll.setFillViewport(true);
        LinearLayout inside=box(false);
        scroll.addView(inside,new ScrollView.LayoutParams(-1,-2));
        LinearLayout header=compact?inside:root;
        LinearLayout.LayoutParams fp=new LinearLayout.LayoutParams(-1,-2);
        fp.setMargins(dp(16),dp(4),dp(16),dp(2));header.addView(frame,fp);
        tabs=add(header,box(false),-2,0);tabs.setPadding(dp(16),0,dp(16),dp(7));
        body=add(inside,box(false),-2,0);body.setPadding(dp(20),0,dp(20),dp(30));
        root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        setContentView(root);reload();controls(false);
    }
    @Override protected void onSaveInstanceState(Bundle out){
        super.onSaveInstanceState(out);out.putString("draft",draft.encode());
        out.putInt("tab",tab);out.putInt("format",format);out.putBoolean("all",all);
    }
    private void reload(){
        data=Store.data(this);sample=data==null;
        if(sample)try{
            data=new Store.Data("{\"total\":1482,\"today\":12,\"month\":264,\"checked\":\""+OffsetDateTime.now(Store.MY)+"\"}");
        }catch(Exception e){throw new IllegalStateException(e);}
    }
    @Override protected void onResume(){super.onResume();reload();preview();}
    private void schedulePreview(){preview.removeCallbacks(refreshPreview);preview.postOnAnimation(refreshPreview);}
    private void preview(){
        if(!sample&&!Store.signedIn(this))reload();
        int[][] sizes={actual,{146,68},{330,139},{324,285}};
        int w=sizes[format][0],h=sizes[format][1];
        preview.setImageBitmap(Face.render(this,w,h,data,false,false,draft));
        preview.setContentDescription((sample?"Example. ":"")+draft.describe(data,false,false));
        String msg=sample?"Sample sales":(widgetId>0?"This widget":"Default style");
        if(all)msg=sample?"Sample · All widgets":"All widgets";
        msg+="  ·  "+w+" × "+h+" dp";
        if(draft.reload&&!Face.shortcut(w,h,draft))msg+="  ·  Refresh hidden";
        if(draft.opacity>75&&Math.abs(Color.luminance(draft.colors[0])-Color.luminance(draft.colors[1]))<.11f)
            msg="Low contrast · Try a different number colour";
        summary.setText(msg);
    }
    private void save(){
        if(widgetId>0&&CounterWidget.validId(this,widgetId)==0){
            Toast.makeText(this,"This widget was removed.",Toast.LENGTH_SHORT).show();finish();return;
        }
        draft.save(this,widgetId,all);CounterWidget.draw(this,false);
        Toast.makeText(this,all?"All widgets updated":widgetId==0?"Default style saved":"Widget updated",Toast.LENGTH_SHORT).show();
        finish();
    }
    private void controls(boolean keep){
        int pos=keep?scroll.getScrollY():0;
        tabs.removeAllViews();body.removeAllViews();
        choices(tabs,new String[]{"Display","Colours","Size"},tab,3,i->{tab=i;controls(false);});
        if(tab==0)display();
        else if(tab==1)colours();
        else sizes();
        add(body,new View(this),1,22).setBackgroundColor(MIST);
        if(CounterWidget.ids(this).length>0){
            toggle("Apply to all widgets",all,b->all=b);
            note(widgetId>0?"Leave off to change only this widget. Turning it on also replaces your default style.":
                "Your default is used for new widgets and any you haven’t styled individually. Turn this on to replace individual styles too.");
        }else note("Save a default style, then add the widget to your home screen.");
        if(widgetId>0)add(body,action("Copy default style",false,()->{draft=Style.load(this,0);controls(false);}),-2,14);
        add(body,action("Reset to brand design",false,()->{draft=new Style();controls(false);}),-2,12);
        scroll.post(()->scroll.scrollTo(0,pos));preview();
    }
    private void display(){
        heading("Main number");
        choices(body,Style.METRICS,draft.main,2,i->{draft.choose(i);controls(true);});
        LinearLayout row=add(body,box(true),-2,11);
        flex(row,action("Number only",false,()->{draft.minimal();controls(true);}),-2,0);
        flex(row,action("Full counter",false,()->{
            draft.heading=draft.main!=Style.TOTAL;
            draft.bar=draft.today=draft.month=draft.reload=true;draft.caption=Style.GOAL;controls(true);
        }),-2,7);
        heading("Details");
        toggle("Main number label",draft.heading,b->draft.heading=b);
        if(draft.main!=Style.TODAY)toggle("Today’s sales",draft.today,b->draft.today=b);
        if(draft.main!=Style.MONTH)toggle("This month’s sales",draft.month,b->draft.month=b);
        toggle("Refresh button",draft.reload,b->draft.reload=b);
        heading("All-time goal");
        toggle("Progress bar",draft.bar,b->draft.bar=b);
        choices(body,Style.CAPTIONS,draft.caption,4,i->{draft.caption=i;controls(true);});
        note("The goal starts at 2,000 and doubles when reached. The bar always tracks total sales, even when the main number shows another period.");
    }
    private void colours(){
        heading("Brand palettes");
        LinearLayout row=add(body,box(true),-2,9);
        for(int i=0;i<Style.THEMES.length;i++){
            int index=i;int[] colors=Style.PALETTES[i];
            boolean chosen=Arrays.equals(draft.colors,colors)&&draft.opacity==100;
            Button chip=action(Style.THEMES[i],chosen,()->{draft.palette(index);controls(true);});
            chip.setBackground(shape(colors[0],15,chosen?BLUE:LINE));
            if(chosen)((GradientDrawable)chip.getBackground()).setStroke(dp(3),0xff8caabc);
            chip.setTextColor(colors[1]);chip.setTextSize(13);chip.setTypeface(Face.brand(this));
            flex(row,chip,57,i==0?0:6);
        }
        heading("Custom colours");
        String[] names={"Background","Main number","Details","Bar & accents"};
        for(int i=0;i<4;i++){
            int pos=i;
            LinearLayout line=add(body,box(true),55,4);
            line.setPadding(dp(12),0,dp(14),0);line.setBackground(shape(PALE,14,0));
            View dot=new View(this);dot.setBackground(shape(draft.colors[i],12,LINE));line.addView(dot,dp(32),dp(32));
            flex(line,text(names[i],15,INK,true),-2,12);
            line.addView(text(Style.hex(draft.colors[i]),13,SLATE,false));
            line.setContentDescription("Change "+names[i]+" colour, "+Style.hex(draft.colors[i]));
            line.setOnClickListener(v->pick(names[pos],pos));
        }
        slider("Background opacity",0,100,draft.opacity,v->draft.opacity=v);
        note("Choose a colour above or enter a hex code. At 0% opacity, your wallpaper shows through.");
    }
    private void sizes(){
        slider("Number size",60,150,draft.scale,v->draft.scale=v);
        note("Digits stay centred and fit the available space. Wider totals may stop growing to avoid clipping.");
        heading("Preview size");
        choices(body,new String[]{widgetId>0?"Actual":"Default","Small","Wide","Square"},format,4,i->{format=i;controls(true);});
        note("These sizes change the preview only. To resize the widget on your phone, touch and hold it on your home screen, then drag its edges.");
        note("On very small widgets the refresh button hides automatically. Tap the number to open the app.");
        add(body,action("Set number size to 100%",false,()->{draft.scale=100;controls(true);}),-2,15);
    }

    private void pick(String name,int index){
        ScrollView pane=new ScrollView(this);
        LinearLayout content=box(false);content.setPadding(dp(20),dp(10),dp(20),dp(8));pane.addView(content);
        View swatch=add(content,new View(this),48,0);
        LinearLayout presets=add(content,box(true),-2,8);
        EditText hex=add(content,new EditText(this),52,6);
        hex.setTextSize(17);hex.setTextColor(INK);hex.setSingleLine(true);hex.setHint("#294865");
        hex.setContentDescription("Hex colour");hex.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS|InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS);
        hex.setFilters(new InputFilter[]{new InputFilter.LengthFilter(7)});
        int[] chosen={draft.colors[index]};
        boolean[] editing={false};
        SeekBar[] sliders=new SeekBar[3];
        TextView[] names=new TextView[3];
        String[] channels={"Red","Green","Blue"};
        Runnable render=()->{
            swatch.setBackground(shape(chosen[0],14,LINE));
            for(int i=0;i<3;i++){
                int v=(chosen[0]>>(16-8*i))&255;
                sliders[i].setProgress(v);names[i].setText(channels[i]+"   "+v);
            }
        };
        IntConsumer set=c->{
            editing[0]=true;chosen[0]=c;hex.setText(Style.hex(c));hex.setSelection(hex.length());
            hex.setError(null);editing[0]=false;render.run();
        };
        for(int c:new int[]{WHITE,MIST,0xffb4ccda,BLUE,SLATE,INK,Color.BLACK}){
            View chip=new View(this);chip.setBackground(shape(c,14,LINE));
            chip.setContentDescription("Use "+Style.hex(c));chip.setOnClickListener(v->set.accept(c));
            flex(presets,chip,40,presets.getChildCount()==0?0:6);
        }
        for(int i=0;i<3;i++){
            names[i]=add(content,text(channels[i],13,SLATE,true),-2,3);
            sliders[i]=seek(content,255,0,n->set.accept(Color.rgb(sliders[0].getProgress(),sliders[1].getProgress(),sliders[2].getProgress())));
            sliders[i].setContentDescription(channels[i]);
        }
        set.accept(chosen[0]);
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle(name).setView(pane)
            .setNegativeButton("Cancel",null).setPositiveButton("Use colour",(d,w)->{
                draft.colors[index]=chosen[0];if(index==0&&draft.opacity==0)draft.opacity=100;controls(true);
            }).create();
        dialog.show();
        hex.addTextChangedListener(new TextWatcher(){
            public void beforeTextChanged(CharSequence s,int i,int n,int m){}
            public void onTextChanged(CharSequence s,int i,int n,int m){}
            public void afterTextChanged(Editable e){
                String value=e.toString().trim();
                boolean valid=value.matches("#?[0-9a-fA-F]{6}");
                dialog.getButton(AlertDialog.BUTTON_POSITIVE).setEnabled(valid);
                if(!valid||editing[0])return;
                chosen[0]=Color.parseColor(value.startsWith("#")?value:"#"+value);render.run();
            }
        });
    }
}
