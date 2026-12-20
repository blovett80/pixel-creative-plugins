// After Effects ScriptUI panel or File > Scripts > Run Script File
(function(host){
  var panel=host instanceof Panel?host:new Window("palette","Pixel Media",undefined,{resizeable:true});
  panel.orientation="column";
  panel.alignChildren=["fill","top"];
  var info=panel.add("statictext",undefined,"PixelDojo + PixelRouter");
  function place(file){
    if(!file||!file.exists)throw Error("Choose a saved result first.");
    if(!app.project)throw Error("Open a project first.");
    var comp=app.project.activeItem;
    app.beginUndoGroup("Import Pixel Media");
    try{
      var item=app.project.importFile(new ImportOptions(file));
      if(comp instanceof CompItem)comp.layers.add(item);
      info.text="Imported "+file.name;
    }finally{app.endUndoGroup();}
  }
  function button(label,fn){
    panel.add("button",undefined,label).onClick=function(){try{fn();}catch(error){alert(error.message);}};
  }
  function latest(kind){
    var marker=File("~/PixelStudio/latest-"+kind+".txt");
    if(!marker.open("r"))throw Error("Create media with Pixel Media first.");
    var name=marker.readln();marker.close();
    if(!/^[A-Za-z0-9-]+\.(png|jpg|webp|mp4)$/.test(name))throw Error("Invalid result name.");
    place(File("~/PixelStudio/"+name));
  }
  button("Import latest image",function(){latest("image");});
  button("Import latest video",function(){latest("video");});
  button("Choose saved result",function(){var f=File.openDialog("Select an image or video");if(f)place(f);});
  panel.onResizing=panel.onResize=function(){this.layout.resize();};
  panel.layout.layout(true);
  if(panel instanceof Window)panel.show();
})(this);
