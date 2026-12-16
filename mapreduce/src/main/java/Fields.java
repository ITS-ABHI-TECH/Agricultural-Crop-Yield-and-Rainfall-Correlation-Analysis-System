import java.util.*;
import java.io.*;
import org.apache.commons.csv.*;
import org.apache.hadoop.io.*;
import org.apache.hadoop.mapreduce.*;
import org.apache.hadoop.mapreduce.lib.input.*;
import org.apache.hadoop.mapreduce.lib.output.*;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.conf.*;
import org.apache.hadoop.util.*;

public class Fields extends Configured implements Tool {
 static String clean(String s){return s.trim().toUpperCase(Locale.ROOT).replaceAll("\\s+"," ");}
 public static class Parse extends Mapper<LongWritable,Text,Text,Text>{
  public void map(LongWritable pos,Text line,Context c)throws IOException,InterruptedException{
   boolean rain=((FileSplit)c.getInputSplit()).getPath().getName().startsWith("rain");
   String src=rain?"Rain":"Crop";
   if(pos.get()==0)return;
   c.getCounter(src,"rows").increment(1);
   try{
    CSVRecord r=CSVParser.parse(line.toString(),CSVFormat.DEFAULT).getRecords().get(0);
    String state=clean(r.get(0));
    int y=Integer.parseInt(r.get(rain?1:2));
    String crop=rain?"RAIN":clean(r.get(4));
    if(!state.matches("PUNJAB|BIHAR|JHARKHAND|CHHATTISGARH|UTTARAKHAND|HIMACHAL PRADESH|ARUNACHAL PRADESH")
       ||y<2001||y>2014||(!rain&&(!clean(r.get(3)).equals("KHARIF")||!crop.matches("RICE|MAIZE|BAJRA|JOWAR|GROUNDNUT")))){
      c.getCounter(src,"outside").increment(1);return;
    }
    String d=rain?"STATE":clean(r.get(1));
    double a=Double.parseDouble(r.get(rain?14:5)),b=Double.parseDouble(r.get(rain?17:6));
    if(d.isEmpty()||!Double.isFinite(a+b)||a<0||b<0||(rain?b>a:a==0))throw new IllegalArgumentException();
    c.write(new Text(state+"\t"+y+"\t"+crop),new Text(d+"\t"+a+"\t"+b));
   }catch(RuntimeException ex){c.getCounter(src,"invalid").increment(1);}
  }
 }
 public static class Sum extends Reducer<Text,Text,Text,Text>{
  public void reduce(Text key,Iterable<Text> vs,Context c)throws IOException,InterruptedException{
   Map<String,String> seen=new TreeMap<>();
   boolean bad=false;
   String src=key.toString().endsWith("RAIN")?"Rain":"Crop";
   for(Text v:vs){
    String s=v.toString(),prev=seen.put(s.split("\t")[0],s);
    if(prev!=null){c.getCounter(src,"duplicates").increment(1);if(!prev.equals(s))bad=true;}
   }
   if(bad){c.getCounter(src,"conflicting_groups").increment(1);return;}
   double a=0,b=0;
   for(String s:seen.values()){String[] p=s.split("\t");a+=Double.parseDouble(p[1]);b+=Double.parseDouble(p[2]);}
   c.getCounter(src,"accepted").increment(seen.size());
   c.getCounter(src,"groups").increment(1);
   c.write(key,new Text(a+"\t"+b+"\t"+seen.size()));
  }
 }
 public int run(String[] args)throws Exception{
  Job j=Job.getInstance(getConf(),"AgriPulse | Kharif totals and rainfall QA");
  j.setJarByClass(Fields.class);j.setMapperClass(Parse.class);j.setReducerClass(Sum.class);
  j.setOutputKeyClass(Text.class);j.setOutputValueClass(Text.class);j.setNumReduceTasks(1);
  FileInputFormat.setInputDirRecursive(j,true);
  FileInputFormat.addInputPath(j,new Path(args[0]));
  FileOutputFormat.setOutputPath(j,new Path(args[1]));
  return j.waitForCompletion(true)?0:1;
 }
 public static void main(String[] args)throws Exception{System.exit(ToolRunner.run(new Fields(),args));}
}
