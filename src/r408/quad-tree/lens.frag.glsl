if(cut){
     if(!gl_FrontFacing)discard;
     mat3 axes=mat3(vGemX.xyz,vGemY.xyz,cross(vGemX.xyz,vGemY.xyz));
     vec3 factor=vec3(1.,.583771,1.);
     vec3 rayLocal=transpose(axes)*V*factor;
     vec4 surface;
     float farFace;
     qPlanes408(surface,farFace,bakedPoint408,rayLocal);
     if(farFace>surface.w||surface.w>1.95)discard;
     bakedPoint408+=surface.w*rayLocal;
     vec4 image408=textureLod(uQFacet408,.5+.5*bakedPoint408.xy,0.);
     vec3 normal408=normalize(surface.xyz*factor);
     vec3 bake408=image408.xyz*2.-1.;
     bake408.z*=sign(surface.z);
     float blend408=smoothstep(.149,.613,abs(surface.z))*smoothstep(.096,.3,image408.a);
     vec3 test408=normalize(axes*mix(normal408,bake408,blend408*.96));
     face=dot(test408,V)>0.?test408:normalize(axes*normal408);
   }

#ifdef VESSEL408
   {
     qVessel408(face,vaseAxis408,vaseHeight408,decor408,V);
     smoothN=face;
   }

#endif
