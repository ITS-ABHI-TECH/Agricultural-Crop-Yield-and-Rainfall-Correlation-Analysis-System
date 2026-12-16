import org.apache.hadoop.hbase.*;
import org.apache.hadoop.hbase.client.*;
import static org.apache.hadoop.hbase.util.Bytes.toBytes;
import java.nio.file.*;
import java.util.*;
public class Load {
 public static void main(String[] args)throws Exception{
  try(Connection c=ConnectionFactory.createConnection(HBaseConfiguration.create());
      Table t=c.getTable(TableName.valueOf("agriculture_records"))){
   List<Put> batch=new ArrayList<>();
   for(String f:args)for(String line:Files.readAllLines(Paths.get(f))){
    String[] v=line.split("\t");
    Put p=new Put(toBytes(v[0]+"#"+v[2]+"#"+v[1]));
    p.addColumn(toBytes("crop"),toBytes("name"),toBytes(v[2]));
    p.addColumn(toBytes("crop"),toBytes("tpha"),toBytes(v[6]));
    p.addColumn(toBytes("rain"),toBytes("annual"),toBytes(v[7]));
    batch.add(p);
   }
   t.put(batch);
   System.out.println("Rows written: "+batch.size());
   System.out.println(t.get(new Get(batch.get(0).getRow())));
  }
 }
}
