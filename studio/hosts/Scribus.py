import scribus


def place():
    if not scribus.haveDoc():
        raise ValueError("Open a document first.")
    path = generate()
    if not path:
        return
    w,h=scribus.getPageSize()
    frame=scribus.createImage(w/8,h/8,3*w/4,3*h/4)
    try:
        scribus.loadImage(str(path),frame)
        scribus.setScaleImageToFrame(True,True,frame)
    except Exception:
        scribus.deleteObject(frame)
        raise
    scribus.selectObject(frame)


try:
    place()
except Exception as error:
    scribus.messageBox("Pixel Media",str(error))
