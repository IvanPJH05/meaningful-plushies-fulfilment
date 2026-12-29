package com.meaningfulplushies.counter;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.*;
import android.text.InputType;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.widget.*;

public final class CounterActivity extends Activity {
    private static final int INK=0xff294865, MUTED=0xff526e83;
    private LinearLayout root;
    private ImageView card;
    private EditText username,password;
    private TextView status;
    private Button primary,refresh;
    private int widgetId;
    private boolean active,busy,authed;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable tick=()->sync(false);
    int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private void add(View v,int height,int above){
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,height);
        lp.topMargin=dp(above);root.addView(v,lp);
    }
    private TextView label(String title,int sp,boolean bold,int gap){
        TextView t=new TextView(this);t.setText(title);t.setTextSize(sp);
        t.setTextColor(bold?INK:MUTED);t.setGravity(Gravity.CENTER);
        t.setTypeface(Typeface.create("sans-serif",bold?Typeface.BOLD:Typeface.NORMAL));
        t.setLineSpacing(dp(2),1);add(t,-2,gap);return t;
    }
    private GradientDrawable background(int color,int border){
        GradientDrawable b=new GradientDrawable();b.setColor(color);
        b.setCornerRadius(dp(15));if(border!=0)b.setStroke(dp(1),border);return b;
    }
    private EditText field(String hint,boolean secret){
        EditText t=new EditText(this);t.setHint(hint);t.setContentDescription(hint);t.setSingleLine(true);
        t.setTextSize(16);t.setTextColor(INK);t.setHintTextColor(MUTED);t.setSaveEnabled(false);
        t.setPadding(dp(16),0,dp(12),0);t.setBackground(background(0xffffffff,0xffc2cfd7));
        t.setInputType(InputType.TYPE_CLASS_TEXT | (secret?InputType.TYPE_TEXT_VARIATION_PASSWORD:InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS));
        t.setAutofillHints(secret?View.AUTOFILL_HINT_PASSWORD:View.AUTOFILL_HINT_USERNAME);
        add(t,dp(54),12);return t;
    }
    private Button button(String label,boolean solid,View.OnClickListener listener){
        Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setTextSize(16);
        b.setTextColor(solid?Color.WHITE:INK);b.setBackground(background(solid?INK:0xffe5ebee,0));
        b.setOnClickListener(listener);add(b,dp(52),12);return b;
    }
    @Override public void onCreate(Bundle saved){
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);
        scroll.setBackgroundColor(Color.WHITE);
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);root.setPadding(dp(22),dp(24),dp(22),dp(24));
        scroll.addView(root,new ScrollView.LayoutParams(-1,-2));
        scroll.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;
        });
        setContentView(scroll);
        selectWidget(getIntent());
        render();
    }
    private void selectWidget(Intent intent){
        widgetId=CounterWidget.validId(this,intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,0));
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);setIntent(intent);selectWidget(intent);
        if(authed&&!busy)render();
    }
    private void customise(){
        startActivity(new Intent(this,CustomiseActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,widgetId));
    }
    private void render(){
        root.removeAllViews();authed=Store.signedIn(this);
        if(!authed){
            label("MP Counter Live",26,true,0).setTypeface(Face.brand(this));
            label("Sign in with your fulfilment admin account to set up the home screen counter.",16,false,14);
            username=field("Username",false); password=field("Password",true);
            password.setOnEditorActionListener((t,a,e)->{sync(true);return true;});
            primary=button("Sign in",true,v->sync(true));
            label("Your password is never saved by MP Counter.",13,false,12);
            button("Customise widget",false,v->customise());
        }else{
            card=new ImageView(this);card.setAdjustViewBounds(true);
            card.setMaxHeight(dp(255));card.setScaleType(ImageView.ScaleType.FIT_CENTER);
            card.setBackground(background(0xffe5ebee,0));card.setPadding(dp(12),dp(12),dp(12),dp(12));
            add(card,-2,0);updateCard();
            primary=button(widgetId>0?"Customise this widget":"Customise widget",true,v->customise());
            button("Add widget to home screen",false,v->pin());
            refresh=button("Refresh now",false,v->sync(false));
            label("Your goal starts at 2,000 and doubles each time you reach it. Anyone who can see your home screen can see the count.",14,false,18);
            label("Sales trigger silent updates. If Android delays a message, the widget checks again in the background.",13,false,9);
            button("Sign out on this phone",false,v->signOut());
        }
        status=label("",14,false,16);
    }
    private void updateCard(){
        Store.Data d=Store.data(this);
        Style s=Style.load(this,widgetId);
        int[] size=CounterWidget.size(this,widgetId);
        card.setImageBitmap(Face.render(this,size[0],size[1],d,Store.offline(this),false,s));
        card.setContentDescription(s.describe(d,Store.offline(this),false)+". Customise widget");
        card.setOnClickListener(v->customise());
    }
    private void pin(){
        AppWidgetManager m=AppWidgetManager.getInstance(this);
        if(m.isRequestPinAppWidgetSupported()&&m.requestPinAppWidget(CounterWidget.component(this),null,null))
            status.setText("Confirm the widget on your home screen.");
        else status.setText("Long-press a blank area on your home screen, choose Widgets, then MP Counter Live.");
    }
    private void signOut(){
        handler.removeCallbacks(tick);busy=true;
        Context app=getApplicationContext();
        Store.serial.execute(()->{
            Live.remove(app);Store.clear(app);RefreshJob.cancel(app);CounterWidget.draw(app,false);
            runOnUiThread(()->{if(!isDestroyed()){busy=false;render();}});
        });
    }
    private void later(){
        handler.removeCallbacks(tick);
        if(authed&&active&&!busy)handler.postDelayed(tick,20000);
    }
    private void sync(boolean login){
        if(busy||(!login&&!authed))return;
        final String user=login?username.getText().toString().trim():null;
        final String pass=login?password.getText().toString():null;
        if(login){
            if(user.isEmpty()||pass.isEmpty()){status.setText("Enter your username and password.");return;}
            password.setText("");
            getSystemService(InputMethodManager.class).hideSoftInputFromWindow(password.getWindowToken(),0);
        }
        busy=true; handler.removeCallbacks(tick);
        if(login){primary.setEnabled(false);status.setText("Signing in…");}
        else{refresh.setEnabled(false);refresh.setText("Refreshing…");}
        Context app=getApplicationContext();
        Store.serial.execute(()->{
            String message=Store.sync(app,user,pass);
            CounterWidget.draw(app,false);RefreshJob.schedule(app);
            runOnUiThread(()->{
                if(isDestroyed())return;
                busy=false;
                if(authed!=Store.signedIn(this))render();
                if(authed){updateCard();refresh.setEnabled(true);refresh.setText("Refresh now");}
                primary.setEnabled(true);status.setText(authed&&message.isEmpty()?Live.status(app):message);later();
            });
            if(message.isEmpty()) {
                Live.enroll(app);
                runOnUiThread(()->{if(!isDestroyed()&&active&&!busy&&authed)status.setText(Live.status(app));});
            }
        });
    }
    @Override protected void onResume(){super.onResume();active=true;
        if(authed!=Store.signedIn(this))render();
        if(authed){updateCard();sync(false);}
    }
    @Override protected void onPause(){active=false;handler.removeCallbacks(tick);super.onPause();}
}
